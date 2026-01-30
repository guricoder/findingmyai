import { Hono } from "hono";
import { zValidator } from "@hono/zod-validator";
import { z } from "zod";
import OpenAI from "openai";

const app = new Hono<{ Bindings: Env }>();

// Get all tools with optional filters
app.get("/api/tools", async (c) => {
  const { category, verified, search } = c.req.query();
  
  let sql = "SELECT * FROM ai_tools WHERE 1=1";
  const params: any[] = [];
  
  if (category && category !== "All") {
    sql += " AND category = ?";
    params.push(category);
  }
  
  if (verified === "true") {
    sql += " AND is_verified = 1";
  }
  
  if (search) {
    sql += " AND (name LIKE ? OR description LIKE ?)";
    params.push(`%${search}%`, `%${search}%`);
  }
  
  sql += " ORDER BY is_verified DESC, name ASC";
  
  const result = await c.env.DB.prepare(sql).bind(...params).all();
  return c.json(result.results);
});

// Get tool categories with counts
app.get("/api/categories", async (c) => {
  const result = await c.env.DB.prepare(`
    SELECT category, COUNT(*) as count 
    FROM ai_tools 
    GROUP BY category 
    ORDER BY count DESC
  `).all();
  
  return c.json(result.results);
});

// Get tool statistics
app.get("/api/stats", async (c) => {
  const totalTools = await c.env.DB.prepare("SELECT COUNT(*) as count FROM ai_tools").first();
  const verifiedTools = await c.env.DB.prepare("SELECT COUNT(*) as count FROM ai_tools WHERE is_verified = 1").first();
  const freeTools = await c.env.DB.prepare("SELECT COUNT(*) as count FROM ai_tools WHERE pricing = 'Free'").first();
  
  return c.json({
    total: totalTools?.count || 0,
    verified: verifiedTools?.count || 0,
    free: freeTools?.count || 0,
  });
});

// Get AI-powered tool recommendations
app.post("/api/recommend", 
  zValidator("json", z.object({
    task: z.string(),
  })),
  async (c) => {
    try {
      const { task } = c.req.valid("json");
      
      if (!c.env.OPENAI_API_KEY) {
        return c.json({ error: "OpenAI API key not configured" }, 500);
      }
      
      const client = new OpenAI({
        apiKey: c.env.OPENAI_API_KEY,
      });
      
      // Get all tools from database
      const tools = await c.env.DB.prepare("SELECT * FROM ai_tools").all();
      
      const toolsList = (tools.results as any[]).map(t => 
        `${t.name} (${t.category}): ${t.description}`
      ).join("\n");
      
      const response = await client.chat.completions.create({
        model: "gpt-4o-mini",
        messages: [
          {
            role: "system",
            content: "You are an AI tools expert. Given a user's task, recommend 3-5 most relevant AI tools from the provided list. Return ONLY a JSON array of tool names, nothing else."
          },
          {
            role: "user",
            content: `Task: ${task}\n\nAvailable tools:\n${toolsList}\n\nRecommend the best tools for this task. Return only a JSON array of tool names.`
          }
        ],
        response_format: { type: "json_object" },
      });
      
      const recommendations = JSON.parse(response.choices[0].message.content || "{}");
      
      // Get full tool details
      const recommendedTools = [];
      if (recommendations.tools && Array.isArray(recommendations.tools)) {
        for (const toolName of recommendations.tools) {
          const tool = await c.env.DB.prepare(
            "SELECT * FROM ai_tools WHERE name = ?"
          ).bind(toolName).first();
          
          if (tool) {
            recommendedTools.push(tool);
          }
        }
      }
      
      return c.json({ tools: recommendedTools });
    } catch (error) {
      console.error("Recommendation error:", error);
      return c.json({ error: "Failed to generate recommendations" }, 500);
    }
  }
);

// Get latest AI tools updates using OpenAI
app.get("/api/updates", async (c) => {
  try {
    if (!c.env.OPENAI_API_KEY) {
      return c.json({ error: "OpenAI API key not configured" }, 500);
    }
    
    const client = new OpenAI({
      apiKey: c.env.OPENAI_API_KEY,
    });
    
    const response = await client.chat.completions.create({
      model: "gpt-4o-mini",
      messages: [
        {
          role: "system",
          content: "You are an AI tools expert. Provide 4-6 recent notable updates or new AI tools from December 2024 and early 2025. Return a JSON object with an 'updates' array where each item has 'title' (tool or update name), 'description' (brief description), 'category' (type of update like 'New Release', 'Major Update', 'Feature Addition'), and 'date' (approximate date of the update in format 'Dec 28, 2024' or 'Jan 2, 2025'). Be concise and factual."
        },
        {
          role: "user",
          content: "What are the latest updates in AI tools? Include new releases and major updates to existing tools from the past few weeks. Include approximate dates for each update."
        }
      ],
      response_format: { type: "json_object" },
    });
    
    const data = JSON.parse(response.choices[0].message.content || "{}");
    
    return c.json({ updates: data.updates || [] });
  } catch (error) {
    console.error("Updates error:", error);
    return c.json({ error: "Failed to fetch updates" }, 500);
  }
});

// Get detailed information about a specific update
app.post("/api/update-details",
  zValidator("json", z.object({
    title: z.string(),
    category: z.string(),
  })),
  async (c) => {
    try {
      const { title, category } = c.req.valid("json");
      
      if (!c.env.OPENAI_API_KEY) {
        return c.json({ error: "OpenAI API key not configured" }, 500);
      }
      
      const client = new OpenAI({
        apiKey: c.env.OPENAI_API_KEY,
      });
      
      const response = await client.chat.completions.create({
        model: "gpt-4o-mini",
        messages: [
          {
            role: "system",
            content: "You are an AI tools expert. Provide detailed information about a specific AI tool update or release. Include key features, improvements, pricing changes if applicable, and why it matters. Keep it brief but informative (2-4 short paragraphs)."
          },
          {
            role: "user",
            content: `Tell me more details about this AI tool update: "${title}" (Category: ${category}). What are the key highlights and why is this significant?`
          }
        ],
      });
      
      const details = response.choices[0].message.content || "";
      
      return c.json({ details });
    } catch (error) {
      console.error("Update details error:", error);
      return c.json({ error: "Failed to fetch update details" }, 500);
    }
  }
);

// Compare AI tools
app.post("/api/compare",
  zValidator("json", z.object({
    tools: z.array(z.object({
      name: z.string(),
      category: z.string(),
      description: z.string(),
      pricing: z.string(),
    })),
  })),
  async (c) => {
    try {
      const { tools } = c.req.valid("json");
      
      if (!c.env.OPENAI_API_KEY) {
        return c.json({ error: "OpenAI API key not configured" }, 500);
      }
      
      if (tools.length < 2) {
        return c.json({ error: "At least 2 tools are required for comparison" }, 400);
      }
      
      const client = new OpenAI({
        apiKey: c.env.OPENAI_API_KEY,
      });
      
      const toolsInfo = tools.map(t => 
        `${t.name} (${t.category}, ${t.pricing}): ${t.description}`
      ).join('\n\n');
      
      const response = await client.chat.completions.create({
        model: "gpt-4o-mini",
        messages: [
          {
            role: "system",
            content: "You are an AI tools expert. Compare the provided AI tools objectively based on their features, pricing, use cases, and overall value. Return a JSON object with: 'winner' (name of best overall tool), 'reasoning' (why it's the best), 'features' (object mapping tool names to arrays of key features), 'prosAndCons' (object mapping tool names to objects with 'pros' and 'cons' arrays), and 'recommendation' (overall advice on which tool to choose based on different scenarios)."
          },
          {
            role: "user",
            content: `Compare these AI tools and determine which is better based on facts:\n\n${toolsInfo}\n\nProvide a comprehensive comparison with winner, reasoning, features, pros/cons for each, and recommendation.`
          }
        ],
        response_format: { type: "json_object" },
      });
      
      const comparison = JSON.parse(response.choices[0].message.content || "{}");
      
      return c.json(comparison);
    } catch (error) {
      console.error("Comparison error:", error);
      return c.json({ error: "Failed to compare tools" }, 500);
    }
  }
);

export default app;
