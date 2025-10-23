#!/usr/bin/env node

import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { StdioClientTransport } from '@modelcontextprotocol/sdk/client/stdio.js';
// Removed spawn import as we're using StdioClientTransport's built-in spawning

class MCPClientDemo {
  constructor() {
    this.client = new Client(
      {
        name: 'mcp-client-demo',
        version: '1.0.0',
      },
      {
        capabilities: {},
      }
    );
  }

  async connect() {
    // Create transport that spawns the server process
    const transport = new StdioClientTransport({
      command: 'node',
      args: ['server.js'],
    });

    await this.client.connect(transport);
    console.log('✅ Connected to MCP server');
  }

  async demonstrateCapabilities() {
    console.log('\n🔧 Listing available tools...');
    const tools = await this.client.listTools();
    console.log('Available tools:', tools.tools.map(t => t.name).join(', '));

    console.log('\n📚 Listing available resources...');
    const resources = await this.client.listResources();
    console.log('Available resources:', resources.resources.map(r => r.name).join(', '));

    console.log('\n🧮 Testing calculator tool...');
    const calcResult = await this.client.callTool({
      name: 'calculate',
      arguments: { expression: '15 + 25 * 2' },
    });
    console.log('Calculation result:', calcResult.content[0].text);

    console.log('\n💬 Testing echo tool...');
    const echoResult = await this.client.callTool({
      name: 'echo',
      arguments: { message: 'Hello from MCP client!' },
    });
    console.log('Echo result:', echoResult.content[0].text);

    console.log('\n💻 Getting system information...');
    const sysInfoResult = await this.client.callTool({
      name: 'get_system_info',
      arguments: {},
    });
    console.log('System info preview:', sysInfoResult.content[0].text.substring(0, 200) + '...');

    console.log('\n📁 Listing current directory...');
    const dirResult = await this.client.callTool({
      name: 'list_directory',
      arguments: { path: '.' },
    });
    console.log('Directory listing:', dirResult.content[0].text);

    console.log('\n📖 Reading server configuration resource...');
    const configResource = await this.client.readResource({
      uri: 'demo://config',
    });
    console.log('Config resource:', configResource.contents[0].text);

    console.log('\n📊 Reading sample data resource...');
    const sampleDataResource = await this.client.readResource({
      uri: 'demo://sample-data',
    });
    const sampleData = JSON.parse(sampleDataResource.contents[0].text);
    console.log('Sample data preview:');
    console.log('- Users:', sampleData.users.length);
    console.log('- Products:', sampleData.products.length);
    console.log('- Last updated:', sampleData.stats.lastUpdated);

    console.log('\n✍️  Testing file operations...');
    
    // Write a test file
    const writeResult = await this.client.callTool({
      name: 'write_file',
      arguments: {
        path: './test-file.txt',
        content: 'Hello from MCP server demo!\nThis file was created by the MCP client.\nTimestamp: ' + new Date().toISOString(),
      },
    });
    console.log('Write result:', writeResult.content[0].text);

    // Read the test file back
    const readResult = await this.client.callTool({
      name: 'read_file',
      arguments: { path: './test-file.txt' },
    });
    console.log('Read result:', readResult.content[0].text);

    console.log('\n🎉 Demo completed successfully!');
  }

  async run() {
    try {
      await this.connect();
      await this.demonstrateCapabilities();
    } catch (error) {
      console.error('❌ Error during demo:', error);
    } finally {
      // Clean up
      try {
        await this.client.callTool({
          name: 'list_directory',
          arguments: { path: '.' },
        });
      } catch (e) {
        // Ignore cleanup errors
      }
    }
  }
}

// Interactive mode
async function interactiveMode() {
  const client = new MCPClientDemo();
  await client.connect();

  console.log('\n🎮 Interactive MCP Client Demo');
  console.log('Available commands:');
  console.log('  tools - List available tools');
  console.log('  resources - List available resources');
  console.log('  calc <expression> - Calculate a math expression');
  console.log('  echo <message> - Echo a message');
  console.log('  read <path> - Read a file');
  console.log('  write <path> <content> - Write to a file');
  console.log('  list <path> - List directory contents');
  console.log('  sysinfo - Get system information');
  console.log('  resource <uri> - Read a resource');
  console.log('  demo - Run full demo');
  console.log('  exit - Exit the client');
  console.log('');

  const readline = await import('readline');
  const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout,
  });

  const askQuestion = (question) => {
    return new Promise((resolve) => {
      rl.question(question, resolve);
    });
  };

  while (true) {
    try {
      const input = await askQuestion('mcp> ');
      const [command, ...args] = input.trim().split(' ');

      if (command === 'exit') {
        break;
      }

      switch (command) {
        case 'tools':
          const tools = await client.client.listTools();
          console.log('Available tools:', tools.tools.map(t => `${t.name} - ${t.description}`).join('\n  '));
          break;

        case 'resources':
          const resources = await client.client.listResources();
          console.log('Available resources:', resources.resources.map(r => `${r.uri} - ${r.description}`).join('\n  '));
          break;

        case 'calc':
          if (args.length === 0) {
            console.log('Usage: calc <expression>');
            break;
          }
          const result = await client.client.callTool({
            name: 'calculate',
            arguments: { expression: args.join(' ') },
          });
          console.log(result.content[0].text);
          break;

        case 'echo':
          if (args.length === 0) {
            console.log('Usage: echo <message>');
            break;
          }
          const echoResult = await client.client.callTool({
            name: 'echo',
            arguments: { message: args.join(' ') },
          });
          console.log(echoResult.content[0].text);
          break;

        case 'read':
          if (args.length === 0) {
            console.log('Usage: read <path>');
            break;
          }
          const readResult = await client.client.callTool({
            name: 'read_file',
            arguments: { path: args[0] },
          });
          console.log(readResult.content[0].text);
          break;

        case 'write':
          if (args.length < 2) {
            console.log('Usage: write <path> <content>');
            break;
          }
          const [filePath, ...contentParts] = args;
          const writeResult = await client.client.callTool({
            name: 'write_file',
            arguments: { path: filePath, content: contentParts.join(' ') },
          });
          console.log(writeResult.content[0].text);
          break;

        case 'list':
          const listPath = args[0] || '.';
          const listResult = await client.client.callTool({
            name: 'list_directory',
            arguments: { path: listPath },
          });
          console.log(listResult.content[0].text);
          break;

        case 'sysinfo':
          const sysResult = await client.client.callTool({
            name: 'get_system_info',
            arguments: {},
          });
          console.log(sysResult.content[0].text);
          break;

        case 'resource':
          if (args.length === 0) {
            console.log('Usage: resource <uri>');
            console.log('Available URIs: demo://config, demo://sample-data, demo://help');
            break;
          }
          const resourceResult = await client.client.readResource({
            uri: args[0],
          });
          console.log(resourceResult.contents[0].text);
          break;

        case 'demo':
          await client.demonstrateCapabilities();
          break;

        case '':
          break;

        default:
          console.log('Unknown command. Type "exit" to quit or "demo" to run the full demo.');
      }
    } catch (error) {
      console.error('Error:', error.message);
    }
  }

  rl.close();
}

// Check command line arguments
const args = process.argv.slice(2);
if (args.includes('--interactive') || args.includes('-i')) {
  interactiveMode().catch(console.error);
} else {
  // Run the demo
  const client = new MCPClientDemo();
  client.run().catch(console.error);
}