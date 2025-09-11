#!/usr/bin/env node

import { SerialPort } from 'serialport';
import { ReadlineParser } from '@serialport/parser-readline';
import protobuf from 'protobufjs';
import { Command } from 'commander';
import chalk from 'chalk';

const program = new Command();

// Protocol Buffer message framing constants
const UART_START_BYTE = 0xAA;
const UART_END_BYTE = 0x55;
const UART_MAX_PAYLOAD_SIZE = 1024;

class SmartKnobTester {
    constructor() {
        this.port = null;
        this.parser = null;
        this.root = null;
        this.messageId = 0;
        this.isConnected = false;
    }

    async initialize() {
        try {
            // Load Protocol Buffer definitions
            this.root = await protobuf.load('./smartknob.proto');
            console.log(chalk.green('✅ Protocol Buffer definitions loaded'));
            
            // Get message types
            this.FromSmartKnob = this.root.lookupType('PB.FromSmartKnob');
            this.ToSmartknob = this.root.lookupType('PB.ToSmartknob');
            this.HapticsConfig = this.root.lookupType('PB.HapticsConfig');
            this.LightingConfig = this.root.lookupType('PB.LightingConfig');
            this.TemperatureConfig = this.root.lookupType('PB.TemperatureConfig');
            
            console.log(chalk.green('✅ Message types loaded'));
        } catch (error) {
            console.error(chalk.red('❌ Failed to load Protocol Buffer definitions:'), error.message);
            process.exit(1);
        }
    }

    async connect(portPath, baudRate = 115200) {
        try {
            this.port = new SerialPort({
                path: portPath,
                baudRate: baudRate,
                autoOpen: false
            });

            this.parser = this.port.pipe(new ReadlineParser({ delimiter: '\n' }));

            // Set up event handlers
            this.port.on('open', () => {
                this.isConnected = true;
                console.log(chalk.green(`✅ Connected to ${portPath} at ${baudRate} baud`));
            });

            this.port.on('error', (err) => {
                console.error(chalk.red('❌ Serial port error:'), err.message);
                this.isConnected = false;
            });

            this.port.on('close', () => {
                this.isConnected = false;
                console.log(chalk.yellow('⚠️  Serial port closed'));
            });

            this.parser.on('data', (data) => {
                this.handleIncomingData(data);
            });

            await this.port.open();
            
            // Wait a bit for connection to stabilize
            await new Promise(resolve => setTimeout(resolve, 1000));
            
        } catch (error) {
            console.error(chalk.red('❌ Failed to connect:'), error.message);
            throw error;
        }
    }

    handleIncomingData(data) {
        try {
            // Parse the incoming message
            const message = this.parseMessage(data);
            if (message) {
                this.handleMessage(message);
            }
        } catch (error) {
            console.error(chalk.red('❌ Error parsing incoming data:'), error.message);
        }
    }

    parseMessage(data) {
        // Convert hex string to buffer
        const buffer = Buffer.from(data.trim(), 'hex');
        
        if (buffer.length < 6) {
            console.log(chalk.yellow('⚠️  Message too short, ignoring'));
            return null;
        }

        // Check start byte
        if (buffer[0] !== UART_START_BYTE) {
            console.log(chalk.yellow('⚠️  Invalid start byte, ignoring'));
            return null;
        }

        // Check end byte
        if (buffer[buffer.length - 1] !== UART_END_BYTE) {
            console.log(chalk.yellow('⚠️  Invalid end byte, ignoring'));
            return null;
        }

        // Extract message components
        const messageType = buffer[1];
        const payloadLength = buffer[2];
        const payload = buffer.slice(3, 3 + payloadLength);
        const checksum = buffer[3 + payloadLength];

        // Verify checksum
        const calculatedChecksum = this.calculateChecksum(buffer.slice(1, 3 + payloadLength));
        if (checksum !== calculatedChecksum) {
            console.log(chalk.yellow('⚠️  Checksum mismatch, ignoring'));
            return null;
        }

        // Decode Protocol Buffer message
        try {
            const decodedMessage = this.FromSmartKnob.decode(payload);
            return {
                type: messageType,
                payload: decodedMessage
            };
        } catch (error) {
            console.log(chalk.yellow('⚠️  Failed to decode Protocol Buffer message:'), error.message);
            return null;
        }
    }

    handleMessage(message) {
        const { payload } = message;
        
        console.log(chalk.blue('\n📨 Received message:'));
        console.log(chalk.cyan(`   Protocol Version: ${payload.protocol_version}`));
        
        if (payload.payload) {
            const payloadType = Object.keys(payload.payload)[0];
            console.log(chalk.cyan(`   Payload Type: ${payloadType}`));
            
            switch (payloadType) {
                case 'angle_change_event':
                    this.handleAngleChangeEvent(payload.payload.angle_change_event);
                    break;
                case 'detent_reached_event':
                    this.handleDetentReachedEvent(payload.payload.detent_reached_event);
                    break;
                case 'snap_point_reached_event':
                    this.handleSnapPointReachedEvent(payload.payload.snap_point_reached_event);
                    break;
                case 'end_stop_reached_event':
                    this.handleEndStopReachedEvent(payload.payload.end_stop_reached_event);
                    break;
                case 'system_startup_event':
                    this.handleSystemStartupEvent(payload.payload.system_startup_event);
                    break;
                case 'temperature_change_event':
                    this.handleTemperatureChangeEvent(payload.payload.temperature_change_event);
                    break;
                default:
                    console.log(chalk.yellow(`   Unknown payload type: ${payloadType}`));
            }
        }
    }

    handleAngleChangeEvent(event) {
        console.log(chalk.green(`   🔄 Angle Change: ${event.angle.toFixed(1)}° (Global: ${event.global_angle.toFixed(1)}°)`));
        console.log(chalk.gray(`      Item: ${event.item_index}, Prev: ${event.prev_item_index}, Dir: ${event.rotation_direction}`));
    }

    handleDetentReachedEvent(event) {
        console.log(chalk.magenta(`   🎯 Detent Reached: ${event.angle.toFixed(1)}° (Global: ${event.global_angle.toFixed(1)}°)`));
        console.log(chalk.gray(`      Item: ${event.item_index}, Prev: ${event.prev_item_index}, Dir: ${event.rotation_direction}`));
    }

    handleSnapPointReachedEvent(event) {
        console.log(chalk.blue(`   ⚡ Snap Point Reached: ${event.angle.toFixed(1)}° (Global: ${event.global_angle.toFixed(1)}°)`));
        console.log(chalk.gray(`      Item: ${event.item_index}, Prev: ${event.prev_item_index}, Dir: ${event.rotation_direction}`));
    }

    handleEndStopReachedEvent(event) {
        console.log(chalk.red(`   🛑 End Stop Reached: ${event.angle.toFixed(1)}° (Global: ${event.global_angle.toFixed(1)}°)`));
        console.log(chalk.gray(`      Item: ${event.item_index}, Prev: ${event.prev_item_index}, Dir: ${event.rotation_direction}`));
    }

    handleSystemStartupEvent(event) {
        console.log(chalk.cyan(`   🚀 System Startup:`));
        console.log(chalk.gray(`      Ready: ${event.system_ready}, Motor: ${event.motor_initialized}, Sensor: ${event.sensor_initialized}, Temp: ${event.temperature_sensor_ready}`));
    }

    handleTemperatureChangeEvent(event) {
        const statusNames = ['Normal', 'Warning', 'Critical', 'Cooldown'];
        const status = statusNames[event.state] || 'Unknown';
        console.log(chalk.yellow(`   🌡️  Temperature: ${event.temperature.toFixed(1)}°C (${status})`));
    }

    async sendMessage(messageType, payload) {
        if (!this.isConnected) {
            throw new Error('Not connected to device');
        }

        try {
            // Encode Protocol Buffer message
            const encodedPayload = this.ToSmartknob.encode(payload).finish();
            
            if (encodedPayload.length > UART_MAX_PAYLOAD_SIZE) {
                throw new Error('Message too large');
            }

            // Create message buffer
            const messageBuffer = Buffer.alloc(encodedPayload.length + 6);
            let pos = 0;

            // Start byte
            messageBuffer[pos++] = UART_START_BYTE;
            
            // Message type
            messageBuffer[pos++] = messageType;
            
            // Payload length
            messageBuffer[pos++] = encodedPayload.length;
            
            // Payload
            encodedPayload.copy(messageBuffer, pos);
            pos += encodedPayload.length;
            
            // Checksum
            const checksum = this.calculateChecksum(messageBuffer.slice(1, pos));
            messageBuffer[pos++] = checksum;
            
            // End byte
            messageBuffer[pos++] = UART_END_BYTE;

            // Send message
            await this.port.write(messageBuffer);
            
            // Convert to hex for logging
            const hexString = messageBuffer.toString('hex').toUpperCase();
            console.log(chalk.green(`📤 Sent message: ${hexString}`));
            
        } catch (error) {
            console.error(chalk.red('❌ Failed to send message:'), error.message);
            throw error;
        }
    }

    calculateChecksum(data) {
        let checksum = 0;
        for (let i = 0; i < data.length; i++) {
            checksum ^= data[i];
        }
        return checksum;
    }

    async sendHapticsConfig(config) {
        const payload = {
            protocol_version: 1,
            nonce: ++this.messageId,
            payload: {
                haptics_config: config
            }
        };
        
        await this.sendMessage(5, payload); // PB_ToSmartknob_haptics_config_tag = 5
    }

    async sendLightingConfig(config) {
        const payload = {
            protocol_version: 1,
            nonce: ++this.messageId,
            payload: {
                lighting_config: config
            }
        };
        
        await this.sendMessage(6, payload); // PB_ToSmartknob_lighting_config_tag = 6
    }

    async sendTemperatureConfig(config) {
        const payload = {
            protocol_version: 1,
            nonce: ++this.messageId,
            payload: {
                temperature_config: config
            }
        };
        
        await this.sendMessage(7, payload); // PB_ToSmartknob_temperature_config_tag = 7
    }

    async disconnect() {
        if (this.port && this.isConnected) {
            await this.port.close();
            console.log(chalk.yellow('🔌 Disconnected from device'));
        }
    }
}

// CLI Commands
program
    .name('smart-knob-test')
    .description('SmartKnob Protocol Buffer Communication Tester')
    .version('1.0.0');

program
    .command('list-ports')
    .description('List available serial ports')
    .action(async () => {
        try {
            const ports = await SerialPort.list();
            console.log(chalk.cyan('\n📋 Available Serial Ports:'));
            ports.forEach(port => {
                console.log(chalk.gray(`   ${port.path} - ${port.manufacturer || 'Unknown'} ${port.productId || ''}`));
            });
        } catch (error) {
            console.error(chalk.red('❌ Failed to list ports:'), error.message);
        }
    });

program
    .command('connect <port>')
    .description('Connect to SmartKnob device')
    .option('-b, --baud <rate>', 'Baud rate', '115200')
    .action(async (port, options) => {
        const tester = new SmartKnobTester();
        
        try {
            await tester.initialize();
            await tester.connect(port, parseInt(options.baud));
            
            console.log(chalk.green('\n🎉 Connected! Press Ctrl+C to disconnect'));
            
            // Keep the process alive
            process.on('SIGINT', async () => {
                await tester.disconnect();
                process.exit(0);
            });
            
            // Wait indefinitely
            await new Promise(() => {});
            
        } catch (error) {
            console.error(chalk.red('❌ Connection failed:'), error.message);
            process.exit(1);
        }
    });

program
    .command('test-haptics <port>')
    .description('Test haptics configuration')
    .option('-d, --detents <count>', 'Number of detents', '12')
    .option('-s, --strength <value>', 'Haptic strength', '1.5')
    .option('-a, --angle <degrees>', 'Starting angle', '0')
    .action(async (port, options) => {
        const tester = new SmartKnobTester();
        
        try {
            await tester.initialize();
            await tester.connect(port);
            
            console.log(chalk.cyan('\n🎛️  Testing Haptics Configuration...'));
            
            const config = {
                angle: parseFloat(options.angle),
                detent_count: parseInt(options.detents),
                strength: parseFloat(options.strength),
                snap_detents: false
            };
            
            await tester.sendHapticsConfig(config);
            console.log(chalk.green('✅ Haptics config sent!'));
            
            // Wait for events
            console.log(chalk.yellow('👂 Listening for events... (Press Ctrl+C to stop)'));
            
            process.on('SIGINT', async () => {
                await tester.disconnect();
                process.exit(0);
            });
            
            await new Promise(() => {});
            
        } catch (error) {
            console.error(chalk.red('❌ Test failed:'), error.message);
            process.exit(1);
        }
    });

program
    .command('test-snaps <port>')
    .description('Test snap detents')
    .option('-d, --detents <count>', 'Number of detents', '24')
    .option('-s, --strength <value>', 'Haptic strength', '2.0')
    .action(async (port, options) => {
        const tester = new SmartKnobTester();
        
        try {
            await tester.initialize();
            await tester.connect(port);
            
            console.log(chalk.cyan('\n⚡ Testing Snap Detents...'));
            
            const config = {
                angle: 0,
                detent_count: parseInt(options.detents),
                strength: parseFloat(options.strength),
                snap_detents: true
            };
            
            await tester.sendHapticsConfig(config);
            console.log(chalk.green('✅ Snap detents config sent!'));
            
            console.log(chalk.yellow('👂 Listening for snap events... (Press Ctrl+C to stop)'));
            
            process.on('SIGINT', async () => {
                await tester.disconnect();
                process.exit(0);
            });
            
            await new Promise(() => {});
            
        } catch (error) {
            console.error(chalk.red('❌ Test failed:'), error.message);
            process.exit(1);
        }
    });

program
    .command('test-endstops <port>')
    .description('Test end stops')
    .option('-f, --first <degrees>', 'First end stop angle', '30')
    .option('-s, --second <degrees>', 'Second end stop angle', '330')
    .option('-d, --detents <count>', 'Number of detents', '12')
    .action(async (port, options) => {
        const tester = new SmartKnobTester();
        
        try {
            await tester.initialize();
            await tester.connect(port);
            
            console.log(chalk.cyan('\n🛑 Testing End Stops...'));
            
            const config = {
                angle: 0,
                detent_count: parseInt(options.detents),
                strength: 2.0,
                first_end_stop: parseFloat(options.first),
                second_end_stop: parseFloat(options.second),
                snap_detents: false
            };
            
            await tester.sendHapticsConfig(config);
            console.log(chalk.green('✅ End stops config sent!'));
            
            console.log(chalk.yellow('👂 Listening for end stop events... (Press Ctrl+C to stop)'));
            
            process.on('SIGINT', async () => {
                await tester.disconnect();
                process.exit(0);
            });
            
            await new Promise(() => {});
            
        } catch (error) {
            console.error(chalk.red('❌ Test failed:'), error.message);
            process.exit(1);
        }
    });

program
    .command('test-temperature <port>')
    .description('Test temperature configuration')
    .option('-w, --warning <temp>', 'Warning temperature', '40')
    .option('-c, --critical <temp>', 'Critical temperature', '50')
    .action(async (port, options) => {
        const tester = new SmartKnobTester();
        
        try {
            await tester.initialize();
            await tester.connect(port);
            
            console.log(chalk.cyan('\n🌡️  Testing Temperature Configuration...'));
            
            const config = {
                warning_temp: parseFloat(options.warning),
                critical_temp: parseFloat(options.critical),
                auto_shutdown: true
            };
            
            await tester.sendTemperatureConfig(config);
            console.log(chalk.green('✅ Temperature config sent!'));
            
            console.log(chalk.yellow('👂 Listening for temperature events... (Press Ctrl+C to stop)'));
            
            process.on('SIGINT', async () => {
                await tester.disconnect();
                process.exit(0);
            });
            
            await new Promise(() => {});
            
        } catch (error) {
            console.error(chalk.red('❌ Test failed:'), error.message);
            process.exit(1);
        }
    });

// Parse command line arguments
program.parse();
