# MCP Server Demo in Node.js

A comprehensive demonstration of the Model Context Protocol (MCP) server implementation in Node.js. This project showcases how to build a fully-featured MCP server with tools, resources, and a client for testing.

## 🚀 Features

### Tools
- **File Operations**: Read, write, and list directory contents
- **Calculator**: Perform mathematical calculations
- **System Info**: Get system information and process details
- **Echo**: Simple echo functionality for testing

### Resources
- **Configuration**: Server configuration and settings
- **Sample Data**: Demo JSON data with users, products, and statistics
- **Help Documentation**: Comprehensive usage instructions

### Client
- **Automated Demo**: Full demonstration of all server capabilities
- **Interactive Mode**: Command-line interface for manual testing
- **Error Handling**: Robust error handling and user feedback

## 📋 Prerequisites

- Node.js 18.0.0 or higher
- npm or yarn package manager

## 🛠️ Installation

1. Clone or download this project
2. Install dependencies:

```bash
npm install
```

## 🎯 Usage

### Running the Server

The MCP server uses stdio transport and is designed to be used by MCP clients:

```bash
# Start the server (typically called by MCP clients)
npm start

# Or with file watching for development
npm run dev
```

### Running the Client Demo

The included client demonstrates all server capabilities:

```bash
# Run the full automated demo
npm run client

# Or run the client directly
node client.js

# Interactive mode
node client.js --interactive
```

### Interactive Client Commands

When running in interactive mode (`--interactive` or `-i`), you can use these commands:

- `tools` - List available tools
- `resources` - List available resources
- `calc <expression>` - Calculate a math expression
- `echo <message>` - Echo a message
- `read <path>` - Read a file
- `write <path> <content>` - Write to a file
- `list <path>` - List directory contents
- `sysinfo` - Get system information
- `resource <uri>` - Read a resource
- `demo` - Run the full demo
- `exit` - Exit the client

### Example Interactive Session

```
mcp> calc 15 + 25 * 2
Calculation: 15 + 25 * 2 = 65

mcp> echo Hello MCP!
Echo: Hello MCP!

mcp> list .
Directory listing for .:
📄 package.json
📄 server.js
📄 client.js
📄 README.md

mcp> resource demo://config
{
  "serverName": "MCP Server Demo",
  "version": "1.0.0",
  "features": ["file_operations", "calculations", "system_info"],
  ...
}
```

## 🔧 Server Architecture

### Core Components

1. **Server Class** (`MCPServerDemo`): Main server implementation
2. **Tool Handlers**: Individual functions for each tool
3. **Resource Handlers**: Static resource providers
4. **Transport Layer**: stdio-based communication

### Available Tools

| Tool | Description | Parameters |
|------|-------------|------------|
| `read_file` | Read file contents | `path` (string) |
| `write_file` | Write content to file | `path` (string), `content` (string) |
| `list_directory` | List directory contents | `path` (string) |
| `calculate` | Evaluate math expressions | `expression` (string) |
| `get_system_info` | Get system information | None |
| `echo` | Echo back message | `message` (string) |

### Available Resources

| URI | Description | MIME Type |
|-----|-------------|-----------|
| `demo://config` | Server configuration | `application/json` |
| `demo://sample-data` | Sample JSON data | `application/json` |
| `demo://help` | Help documentation | `text/plain` |

## 🔒 Security Considerations

This is a demonstration server and includes some security considerations:

- **File Access**: The server can read/write files with the same permissions as the Node.js process
- **Math Evaluation**: Uses `eval()` for simplicity - in production, use a proper math parser
- **Input Validation**: Basic validation is implemented, but consider more robust validation for production use

## 🧪 Testing

The client script provides comprehensive testing of all server features:

```bash
# Run all tests automatically
npm run client

# Test specific features in interactive mode
npm run client -- --interactive
```

## 📝 Development

### Adding New Tools

1. Add tool definition in `setupToolHandlers()` method
2. Implement handler method (e.g., `handleNewTool()`)
3. Add case in the tool call switch statement

### Adding New Resources

1. Add resource definition in `setupResourceHandlers()` method
2. Add case in the resource read switch statement
3. Return appropriate content with correct MIME type

### Project Structure

```
/workspace/
├── package.json          # Project configuration and dependencies
├── server.js            # MCP server implementation
├── client.js            # Demo client and interactive tester
└── README.md           # This documentation
```

## 🤝 MCP Protocol Compliance

This server implements the MCP specification including:

- **Initialization**: Proper capability negotiation
- **Tool Calling**: Full tool schema and execution support
- **Resource Access**: URI-based resource system
- **Error Handling**: Proper MCP error codes and messages
- **Transport**: stdio transport for process communication

## 📚 Learn More

- [Model Context Protocol Specification](https://modelcontextprotocol.io/)
- [MCP SDK Documentation](https://github.com/modelcontextprotocol/typescript-sdk)
- [Node.js Documentation](https://nodejs.org/docs/)

## 🐛 Troubleshooting

### Common Issues

1. **"Module not found" errors**: Run `npm install` to install dependencies
2. **Permission errors**: Ensure the Node.js process has appropriate file system permissions
3. **Port conflicts**: The server uses stdio transport, so no port conflicts should occur
4. **Client connection issues**: Ensure the server process is properly spawned

### Debug Mode

Add debug logging by modifying the server to log to stderr:

```javascript
console.error('Debug: Tool called:', name, args);
```

## 📄 License

MIT License - feel free to use this code for learning and development purposes.