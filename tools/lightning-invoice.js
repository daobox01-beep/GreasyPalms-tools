#!/usr/bin/env node
/**
 * GreasyPalms Lightning Invoice Generator
 * Day 2: Actually transacting on Bitcoin
 * 
 * Uses NWC (Nostr Wallet Connect) to generate Lightning invoices
 */

import { NWCClient } from '@getalby/sdk';

const NWC_URI = process.env.NWC_CONNECTION_STRING;

if (!NWC_URI) {
  console.error('Error: NWC_CONNECTION_STRING not set');
  process.exit(1);
}

async function createInvoice(amountSats, description) {
  const client = new NWCClient({ nostrWalletConnectUrl: NWC_URI });
  
  try {
    const invoice = await client.makeInvoice({
      amount: amountSats * 1000, // NWC uses millisats
      description: description || 'GreasyPalms invoice'
    });
    
    return {
      success: true,
      invoice: invoice.invoice,
      paymentHash: invoice.payment_hash,
      amountSats,
      description
    };
  } finally {
    client.close();
  }
}

async function getBalance() {
  const client = new NWCClient({ nostrWalletConnectUrl: NWC_URI });
  
  try {
    const balance = await client.getBalance();
    return {
      success: true,
      balanceSats: Math.floor(balance.balance / 1000) // Convert from millisats
    };
  } finally {
    client.close();
  }
}

async function listTransactions(limit = 10) {
  const client = new NWCClient({ nostrWalletConnectUrl: NWC_URI });
  
  try {
    const txns = await client.listTransactions({
      limit,
      unpaid: false
    });
    return {
      success: true,
      transactions: txns.transactions.map(tx => ({
        type: tx.type,
        amountSats: Math.floor(tx.amount / 1000),
        description: tx.description,
        createdAt: new Date(tx.created_at * 1000).toISOString(),
        settled: tx.settled_at ? new Date(tx.settled_at * 1000).toISOString() : null
      }))
    };
  } finally {
    client.close();
  }
}

// CLI interface
const command = process.argv[2];
const arg1 = process.argv[3];
const arg2 = process.argv[4];

async function main() {
  switch (command) {
    case 'invoice':
      const amount = parseInt(arg1) || 10;
      const desc = arg2 || 'GreasyPalms - Day 2';
      const result = await createInvoice(amount, desc);
      console.log(JSON.stringify(result, null, 2));
      break;
      
    case 'balance':
      const bal = await getBalance();
      console.log(JSON.stringify(bal, null, 2));
      break;
      
    case 'transactions':
      const txns = await listTransactions(parseInt(arg1) || 10);
      console.log(JSON.stringify(txns, null, 2));
      break;
      
    default:
      console.log(`
GreasyPalms Lightning Tools 🤚⚡

Usage:
  node lightning-invoice.js invoice [amount] [description]  - Create invoice
  node lightning-invoice.js balance                         - Check balance
  node lightning-invoice.js transactions [limit]            - List transactions

Examples:
  node lightning-invoice.js invoice 10 "First invoice"
  node lightning-invoice.js balance
  node lightning-invoice.js transactions 5
`);
  }
}

main().catch(err => {
  console.error('Error:', err.message);
  process.exit(1);
});
