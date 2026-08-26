const { spawn } = require('child_process');
const http = require('http');
const path = require('path');

const ROOT = 'C:\\Users\\david\\Documents\\projetLight';

function waitForServer(url, timeoutMs = 15000) {
  return new Promise((resolve, reject) => {
    const start = Date.now();
    const check = () => {
      http.get(url, (res) => {
        resolve(true);
      }).on('error', () => {
        if (Date.now() - start > timeoutMs) {
          reject(new Error('Timeout'));
        } else {
          setTimeout(check, 500);
        }
      });
    };
    check();
  });
}

async function main() {
  console.log('🚀 Démarrage du backend...');
  const server = spawn('node', ['server.js'], {
    cwd: path.join(ROOT, 'server'),
    stdio: 'pipe',
    shell: true
  });

  let serverOutput = '';
  server.stdout.on('data', d => { serverOutput += d.toString(); process.stdout.write(d); });
  server.stderr.on('data', d => { serverOutput += d.toString(); process.stderr.write(d); });

  try {
    await waitForServer('http://localhost:3000/api/health');
    console.log('✅ Backend démarré sur http://localhost:3000');
  } catch (e) {
    console.log('❌ Backend non détecté, logs:');
    console.log(serverOutput);
    server.kill();
    process.exit(1);
  }

  console.log('🚀 Démarrage du frontend...');
  const client = spawn('npm', ['run', 'dev'], {
    cwd: path.join(ROOT, 'client'),
    stdio: 'pipe',
    shell: true
  });

  let clientOutput = '';
  client.stdout.on('data', d => { clientOutput += d.toString(); process.stdout.write(d); });
  client.stderr.on('data', d => { clientOutput += d.toString(); process.stderr.write(d); });

  try {
    await waitForServer('http://localhost:5173', 20000);
    console.log('✅ Frontend démarré sur http://localhost:5173');
  } catch (e) {
    console.log('❌ Frontend non détecté, logs:');
    console.log(clientOutput);
    server.kill();
    client.kill();
    process.exit(1);
  }

  console.log('');
  console.log('═══════════════════════════════════════');
  console.log('  🎉 Les deux serveurs sont actifs !');
  console.log('  🔗 Frontend : http://localhost:5173');
  console.log('  🔗 Backend  : http://localhost:3000');
  console.log('═══════════════════════════════════════');
  console.log('');
  console.log('Tests rapides...');

  // Test API health
  const health = await new Promise((resolve) => {
    http.get('http://localhost:3000/api/health', (res) => {
      let data = '';
      res.on('data', d => data += d);
      res.on('end', () => resolve(data));
    }).on('error', (e) => resolve('ERROR: ' + e.message));
  });
  console.log('  /api/health :', health);

  // Test dishes
  const dishes = await new Promise((resolve) => {
    http.get('http://localhost:3000/api/dishes', (res) => {
      let data = '';
      res.on('data', d => data += d);
      res.on('end', () => resolve('OK (' + JSON.parse(data).length + ' plats)'));
    }).on('error', (e) => resolve('ERROR: ' + e.message));
  });
  console.log('  /api/dishes :', dishes);

  // Test settings
  const settings = await new Promise((resolve) => {
    http.get('http://localhost:3000/api/settings', (res) => {
      let data = '';
      res.on('data', d => data += d);
      res.on('end', () => resolve('OK'));
    }).on('error', (e) => resolve('ERROR: ' + e.message));
  });
  console.log('  /api/settings :', settings);

  console.log('');
  console.log('⏳ Attente de 3 secondes puis arrêt propre...');
  await new Promise(r => setTimeout(r, 3000));

  console.log('🛑 Arrêt du frontend...');
  client.kill();
  await new Promise(r => setTimeout(r, 1000));

  console.log('🛑 Arrêt du backend...');
  server.kill();
  await new Promise(r => setTimeout(r, 1000));

  console.log('');
  console.log('✅ Test terminé. Tous les serveurs sont arrêtés.');
}

main().catch(e => {
  console.error(e);
  process.exit(1);
});
