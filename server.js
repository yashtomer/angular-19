#!/usr/bin/env node

import { Server } from '@modelcontextprotocol/sdk/server/index.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import {
  CallToolRequestSchema,
  ErrorCode,
  ListResourcesRequestSchema,
  ListToolsRequestSchema,
  McpError,
  ReadResourceRequestSchema,
} from '@modelcontextprotocol/sdk/types.js';
import fs from 'fs/promises';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

class MCPServerDemo {
  constructor() {
    this.server = new Server(
      {
        name: 'mcp-server-demo',
        version: '1.0.0',
      },
      {
        capabilities: {
          resources: {},
          tools: {},
        },
      }
    );

    this.setupToolHandlers();
    this.setupResourceHandlers();
  }

  setupToolHandlers() {
    // List available tools
    this.server.setRequestHandler(ListToolsRequestSchema, async () => {
      return {
        tools: [
          {
            name: 'read_file',
            description: 'Read the contents of a file',
            inputSchema: {
              type: 'object',
              properties: {
                path: {
                  type: 'string',
                  description: 'Path to the file to read',
                },
              },
              required: ['path'],
            },
          },
          {
            name: 'write_file',
            description: 'Write content to a file',
            inputSchema: {
              type: 'object',
              properties: {
                path: {
                  type: 'string',
                  description: 'Path to the file to write',
                },
                content: {
                  type: 'string',
                  description: 'Content to write to the file',
                },
              },
              required: ['path', 'content'],
            },
          },
          {
            name: 'list_directory',
            description: 'List contents of a directory',
            inputSchema: {
              type: 'object',
              properties: {
                path: {
                  type: 'string',
                  description: 'Path to the directory to list',
                },
              },
              required: ['path'],
            },
          },
          {
            name: 'calculate',
            description: 'Perform mathematical calculations',
            inputSchema: {
              type: 'object',
              properties: {
                expression: {
                  type: 'string',
                  description: 'Mathematical expression to evaluate (e.g., "2 + 3 * 4")',
                },
              },
              required: ['expression'],
            },
          },
          {
            name: 'get_system_info',
            description: 'Get system information',
            inputSchema: {
              type: 'object',
              properties: {},
            },
          },
          {
            name: 'echo',
            description: 'Echo back the provided message',
            inputSchema: {
              type: 'object',
              properties: {
                message: {
                  type: 'string',
                  description: 'Message to echo back',
                },
              },
              required: ['message'],
            },
          },
        ],
      };
    });

    // Handle tool calls
    this.server.setRequestHandler(CallToolRequestSchema, async (request) => {
      const { name, arguments: args } = request.params;

      try {
        switch (name) {
          case 'read_file':
            return await this.handleReadFile(args);
          case 'write_file':
            return await this.handleWriteFile(args);
          case 'list_directory':
            return await this.handleListDirectory(args);
          case 'calculate':
            return await this.handleCalculate(args);
          case 'get_system_info':
            return await this.handleGetSystemInfo();
          case 'echo':
            return await this.handleEcho(args);
          default:
            throw new McpError(
              ErrorCode.MethodNotFound,
              `Unknown tool: ${name}`
            );
        }
      } catch (error) {
        if (error instanceof McpError) {
          throw error;
        }
        throw new McpError(
          ErrorCode.InternalError,
          `Error executing tool ${name}: ${error.message}`
        );
      }
    });
  }

  setupResourceHandlers() {
    // List available resources
    this.server.setRequestHandler(ListResourcesRequestSchema, async () => {
      return {
        resources: [
          {
            uri: 'demo://config',
            mimeType: 'application/json',
            name: 'Server Configuration',
            description: 'Configuration settings for the MCP server demo',
          },
          {
            uri: 'demo://sample-data',
            mimeType: 'application/json',
            name: 'Sample Data',
            description: 'Sample JSON data for demonstration purposes',
          },
          {
            uri: 'demo://help',
            mimeType: 'text/plain',
            name: 'Help Documentation',
            description: 'Help documentation for using this MCP server',
          },
        ],
      };
    });

    // Handle resource reads
    this.server.setRequestHandler(ReadResourceRequestSchema, async (request) => {
      const { uri } = request.params;

      switch (uri) {
        case 'demo://config':
          return {
            contents: [
              {
                uri,
                mimeType: 'application/json',
                text: JSON.stringify({
                  serverName: 'MCP Server Demo',
                  version: '1.0.0',
                  features: ['file_operations', 'calculations', 'system_info'],
                  maxFileSize: '10MB',
                  supportedFormats: ['txt', 'json', 'js', 'md'],
                }, null, 2),
              },
            ],
          };

        case 'demo://sample-data':
          return {
            contents: [
              {
                uri,
                mimeType: 'application/json',
                text: JSON.stringify({
                  users: [
                    { id: 1, name: 'Alice', email: 'alice@example.com' },
                    { id: 2, name: 'Bob', email: 'bob@example.com' },
                    { id: 3, name: 'Charlie', email: 'charlie@example.com' },
                  ],
                  products: [
                    { id: 1, name: 'Laptop', price: 999.99, category: 'Electronics' },
                    { id: 2, name: 'Book', price: 19.99, category: 'Education' },
                    { id: 3, name: 'Coffee Mug', price: 12.99, category: 'Kitchen' },
                  ],
                  stats: {
                    totalUsers: 3,
                    totalProducts: 3,
                    lastUpdated: new Date().toISOString(),
                  },
                }, null, 2),
              },
            ],
          };

        case 'demo://help':
          return {
            contents: [
              {
                uri,
                mimeType: 'text/plain',
                text: `MCP Server Demo Help

This MCP server provides the following tools:

1. read_file - Read contents of a file
   Usage: Provide a 'path' parameter with the file path

2. write_file - Write content to a file
   Usage: Provide 'path' and 'content' parameters

3. list_directory - List directory contents
   Usage: Provide a 'path' parameter with the directory path

4. calculate - Perform mathematical calculations
   Usage: Provide an 'expression' parameter with a math expression

5. get_system_info - Get system information
   Usage: No parameters required

6. echo - Echo back a message
   Usage: Provide a 'message' parameter

Resources available:
- demo://config - Server configuration
- demo://sample-data - Sample JSON data
- demo://help - This help text

Example usage with MCP client:
- List tools: Send ListToolsRequest
- Call tool: Send CallToolRequest with tool name and arguments
- List resources: Send ListResourcesRequest  
- Read resource: Send ReadResourceRequest with URI
`,
              },
            ],
          };

        default:
          throw new McpError(
            ErrorCode.InvalidRequest,
            `Unknown resource: ${uri}`
          );
      }
    });
  }

  // Tool implementation methods
  async handleReadFile(args) {
    const { path: filePath } = args;
    
    try {
      const content = await fs.readFile(filePath, 'utf-8');
      return {
        content: [
          {
            type: 'text',
            text: `File content of ${filePath}:\n\n${content}`,
          },
        ],
      };
    } catch (error) {
      throw new McpError(
        ErrorCode.InternalError,
        `Failed to read file: ${error.message}`
      );
    }
  }

  async handleWriteFile(args) {
    const { path: filePath, content } = args;
    
    try {
      await fs.writeFile(filePath, content, 'utf-8');
      return {
        content: [
          {
            type: 'text',
            text: `Successfully wrote ${content.length} characters to ${filePath}`,
          },
        ],
      };
    } catch (error) {
      throw new McpError(
        ErrorCode.InternalError,
        `Failed to write file: ${error.message}`
      );
    }
  }

  async handleListDirectory(args) {
    const { path: dirPath } = args;
    
    try {
      const entries = await fs.readdir(dirPath, { withFileTypes: true });
      const items = entries.map(entry => ({
        name: entry.name,
        type: entry.isDirectory() ? 'directory' : 'file',
        path: path.join(dirPath, entry.name),
      }));

      return {
        content: [
          {
            type: 'text',
            text: `Directory listing for ${dirPath}:\n\n${items
              .map(item => `${item.type === 'directory' ? '📁' : '📄'} ${item.name}`)
              .join('\n')}`,
          },
        ],
      };
    } catch (error) {
      throw new McpError(
        ErrorCode.InternalError,
        `Failed to list directory: ${error.message}`
      );
    }
  }

  async handleCalculate(args) {
    const { expression } = args;
    
    try {
      // Simple expression evaluator (be careful with eval in production!)
      // This is a demo - in production, use a proper math parser
      const sanitizedExpression = expression.replace(/[^0-9+\-*/().\s]/g, '');
      if (sanitizedExpression !== expression) {
        throw new Error('Invalid characters in expression');
      }
      
      const result = eval(sanitizedExpression);
      
      return {
        content: [
          {
            type: 'text',
            text: `Calculation: ${expression} = ${result}`,
          },
        ],
      };
    } catch (error) {
      throw new McpError(
        ErrorCode.InternalError,
        `Failed to calculate expression: ${error.message}`
      );
    }
  }

  async handleGetSystemInfo() {
    const systemInfo = {
      platform: process.platform,
      arch: process.arch,
      nodeVersion: process.version,
      uptime: process.uptime(),
      memoryUsage: process.memoryUsage(),
      cwd: process.cwd(),
      timestamp: new Date().toISOString(),
    };

    return {
      content: [
        {
          type: 'text',
          text: `System Information:\n\n${JSON.stringify(systemInfo, null, 2)}`,
        },
      ],
    };
  }

  async handleEcho(args) {
    const { message } = args;
    
    return {
      content: [
        {
          type: 'text',
          text: `Echo: ${message}`,
        },
      ],
    };
  }

  async run() {
    const transport = new StdioServerTransport();
    await this.server.connect(transport);
    
    // Log to stderr so it doesn't interfere with MCP communication
    console.error('MCP Server Demo started successfully');
    console.error('Available tools: read_file, write_file, list_directory, calculate, get_system_info, echo');
    console.error('Available resources: demo://config, demo://sample-data, demo://help');
  }
}

// Start the server
const server = new MCPServerDemo();
server.run().catch((error) => {
  console.error('Failed to start MCP server:', error);
  process.exit(1);
});