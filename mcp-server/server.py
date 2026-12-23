import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';

dotenv.config();

const app = express();
app.use(cors());
app.use(express.json());

const PORT = process.env.PORT || 5000;

// 8 MCP Tools definition
const TOOLS = [
  { name: 'search_restaurants', description: 'Search restaurants by city, cuisine, and filters' },
  { name: 'get_menu', description: 'Retrieve itemized menu for a restaurant' },
  { name: 'add_to_cart', description: 'Add a menu item to the user cart' },
  { name: 'preview_order', description: 'Generate mandatory order preview with totals and address' },
  { name: 'place_order', description: 'Place verified order after user confirmation' },
  { name: 'track_order', description: 'Track live order lifecycle status' },
  { name: 'validate_dietary', description: 'Validate menu items against user dietary and allergen profile' },
  { name: 'calculate_eta', description: 'Calculate dynamic delivery ETA using Haversine distance' }
];

app.get('/mcp/tools', (req, res) => {
  res.json({ tools: TOOLS });
});

app.post('/mcp/call', (req, res) => {
  const { tool, arguments: args } = req.body;
  const found = TOOLS.find(t => t.name === tool);
  if (!found) {
    return res.status(400).json({ error: `Tool ${tool} not found` });
  }

  // Simulated execution response conforming to MCP spec
  res.json({
    success: true,
    tool,
    result: {
      status: 'executed',
      message: `Tool ${tool} executed successfully via MCP Streamable HTTP protocol.`,
      receivedArguments: args,
      timestamp: new Date().toISOString()
    }
  });
});

app.get('/health', (req, res) => {
  res.json({ status: 'healthy', service: 'Twiggy MCP Server (8 Tools Enabled)' });
});

app.listen(PORT, () => {
  console.log(`Twiggy MCP Server running on port ${PORT}`);
});
