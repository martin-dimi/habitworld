import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import { createMcpServer } from './server';

const server = createMcpServer();
const transport = new StdioServerTransport();
await server.connect(transport);
console.error('habitworld MCP server running on stdio');
