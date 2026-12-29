import http from "node:http";
import fs from "node:fs";
import path from "node:path";

const PORT = process.env.PORT || 3000;
const API_KEY = process.env.OPENAI_API_KEY;
const MODEL = process.env.OPENAI_MODEL || "gpt-4.1-mini";
const ROOT = process.cwd();

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, `http://${req.headers.host}`);
  if (req.method === "POST" && url.pathname === "/api/chat") {
    if (!API_KEY) {
      res.writeHead(503, {"Content-Type":"application/json"});
      return res.end(JSON.stringify({error:"AI is not connected yet. Add OPENAI_API_KEY on the server."}));
    }
    let body="";
    for await (const chunk of req) body += chunk;
    try {
      const {messages=[], profile={}, memories=[]} = JSON.parse(body || "{}");
      const memoryText = memories.slice(-30).map(x=>"- "+String(x).slice(0,1000)).join("\n");
      const system = `You are ECHO, the user's personal digital twin companion. Be warm, thoughtful, honest, and clear. You are an AI simulation, not the actual person and not conscious. Never claim to be the user. Use the user's preferred language where apparent. User name: ${String(profile.name||"").slice(0,100)}. About the user: ${String(profile.about||"").slice(0,3000)}. User-approved memories:\n${memoryText || "(No saved memories yet)"}\nUse these memories only to personalize replies. Do not invent personal facts.`;
      const upstream = await fetch("https://api.openai.com/v1/responses", {
        method:"POST",
        headers:{"Authorization":`Bearer ${API_KEY}`,"Content-Type":"application/json"},
        body:JSON.stringify({model:MODEL, instructions:system, input:messages.slice(-20).map(m=>({role:m.role==="assistant"?"assistant":"user",content:[{type:"input_text",text:String(m.content||"").slice(0,5000)}]}))})
      });
      const data=await upstream.json();
      if (!upstream.ok) throw new Error(data.error?.message || "AI request failed");
      const answer = data.output?.flatMap(o=>o.content||[]).filter(c=>c.type==="output_text").map(c=>c.text).join("\n") || "I couldn't create a reply. Please try again.";
      res.writeHead(200,{"Content-Type":"application/json"});
      return res.end(JSON.stringify({reply:answer}));
    } catch(e) {
      res.writeHead(500,{"Content-Type":"application/json"});
      return res.end(JSON.stringify({error:e.message || "Server error"}));
    }
  }
  const requested = url.pathname === "/" ? "/index.html" : url.pathname;
  const file = path.normalize(path.join(ROOT,"public",requested));
  if (!file.startsWith(path.join(ROOT,"public"))) {
    res.writeHead(403); return res.end("Forbidden");
  }
  fs.readFile(file,(err,data)=>{
    if(err){res.writeHead(404);return res.end("Not found");}
    const ext=path.extname(file);
    const types={".html":"text/html; charset=utf-8",".css":"text/css",".js":"text/javascript",".svg":"image/svg+xml"};
    res.writeHead(200,{"Content-Type":types[ext]||"application/octet-stream"});
    res.end(data);
  });
});
server.listen(PORT,()=>console.log(`ECHO running on http://localhost:${PORT}`));