#!/usr/bin/env node

// Quick test to check if all imports resolve
import('express').then(() => console.log('✓ express')).catch(e => console.log('✗ express:', e.message));
import('cors').then(() => console.log('✓ cors')).catch(e => console.log('✗ cors:', e.message));
import('socket.io').then(() => console.log('✓ socket.io')).catch(e => console.log('✗ socket.io:', e.message));
import('sqlite3').then(() => console.log('✓ sqlite3')).catch(e => console.log('✗ sqlite3:', e.message));
import('sqlite').then(() => console.log('✓ sqlite')).catch(e => console.log('✗ sqlite:', e.message));
import('bcrypt').then(() => console.log('✓ bcrypt')).catch(e => console.log('✗ bcrypt:', e.message));
import('nodemailer').then(() => console.log('✓ nodemailer')).catch(e => console.log('✗ nodemailer:', e.message));

setTimeout(() => console.log('\nDone'), 2000);
