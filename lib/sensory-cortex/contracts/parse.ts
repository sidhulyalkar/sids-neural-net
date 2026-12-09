import { z } from 'zod/v3';
import type { ControlCapability, ControlCommand, SensoryCatalog, SensorySeed } from './schema';
import { ControlCapabilitySchema, ControlCommandSchema, SensorySeedSchema } from './schema';

export function formatZodError(error: z.ZodError): string {
  return error.issues.map((issue) => `${issue.path.join('.')}: ${issue.message}`).join('\n');
}

export function parseSensorySeed(input: unknown): SensorySeed {
  const parsed = SensorySeedSchema.safeParse(input);
  if (!parsed.success) {
    throw new Error(formatZodError(parsed.error));
  }
  return parsed.data;
}

export function assertContractVersion(version: string): void {
  if (version !== 'sensory-cortex.v1') {
    throw new Error(`unsupported sensory contract version ${version}; supported sensory-cortex.v1`);
  }
}

/**
 * Physical writes are refused for every device.
 * Simulation command frames are refused for autonomous and unverified devices.
 * A historically programmable device may receive a simulation frame only.
 */
export function evaluateControlCommand(
  capability: ControlCapability,
  command: ControlCommand,
): { accepted: boolean; reason: string } {
  const parsedCapability = ControlCapabilitySchema.parse(capability);
  const parsedCommand = ControlCommandSchema.parse(command);
  if (parsedCommand.channel === 'physical' || parsedCommand.kind === 'gpio-write') {
    return {
      accepted: false,
      reason: 'physical device control and GPIO writes are outside sensory-cortex.v1',
    };
  }
  if (parsedCapability.mode === 'autonomous-native' || !parsedCapability.acceptsCentralCommand) {
    return {
      accepted: false,
      reason: 'device is not centrally commanded and receives no command frames',
    };
  }
  if (parsedCapability.mode === 'direct-programmable-historical' && parsedCommand.channel === 'simulation') {
    return {
      accepted: true,
      reason: 'simulation-only frame for a historically programmable device',
    };
  }
  return { accepted: false, reason: 'control mode cannot accept a command frame' };
}

export function evaluateDeviceCommand(
  catalog: SensoryCatalog,
  command: ControlCommand,
): { accepted: boolean; reason: string } {
  const device = catalog.devices.find((candidate) => candidate.id === command.deviceId);
  if (!device) {
    return { accepted: false, reason: `unknown device ${command.deviceId}` };
  }
  return evaluateControlCommand(device.control, command);
}
