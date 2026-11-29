#!/usr/bin/env node

/**
 * Kill all ports used by Evolve AI services before starting
 */

import kill from 'kill-port';

const PORTS = [
  9000, // API Gateway
  9001, // Auth Service
  9002, // Student Service
  9003, // Teacher Service
  9004, // Notification Service
  9005, // Exam Service
  9006, // Grading Service
  8000, // AI Service
  8080, // Evolve-main (will auto-find new port)
  8081, // Evolve-Student (will auto-find new port)
  8082, // Evolve-Teacher (will auto-find new port)
  8085, // Evolve-Exam (will auto-find new port)
];

console.log('🔪 Killing ports used by services...\n');

async function killAllPorts() {
  const results = await Promise.allSettled(
    PORTS.map(async (port) => {
      try {
        await kill(port, 'tcp');
        return { port, status: 'killed' };
      } catch (error) {
        // Port might not be in use, which is fine
        return { port, status: 'not in use' };
      }
    })
  );

  results.forEach(({ value }) => {
    if (value) {
      const emoji = value.status === 'killed' ? '✅' : '⚪';
      const message = value.status === 'killed' ? 'Killed' : 'Not in use';
      console.log(`${emoji} Port ${value.port}: ${message}`);
    }
  });

  console.log('\n✨ All ports checked and cleared!\n');
}

killAllPorts().catch((error) => {
  console.error('❌ Error killing ports:', error);
  process.exit(1);
});
