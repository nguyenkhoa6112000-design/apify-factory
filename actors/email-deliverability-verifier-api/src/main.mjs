import { initRuntime, getInput, pushItems, setSummary, logInfo, getLocalItems, exitRuntime } from './lib/runtime.mjs';
import { verifyEmails } from './lib/email-verifier-adapter.mjs';

await initRuntime();

const input = await getInput();
const emails = Array.isArray(input.emails) && input.emails.length > 0
    ? input.emails
    : ['alex@stripe.com', 'info@anthropic.com', 'test@mailinator.com', 'typo@gmial.com', 'nobody@nonexistent-domain-998877.xyz'];

logInfo('Starting Bulk Email & Domain Deliverability Verifier', { count: emails.length });

const items = await verifyEmails({ emails });
for (let i = 0; i < items.length; i += 100) {
    await pushItems(items.slice(i, i + 100));
}

const byStatus = items.reduce((acc, x) => { acc[x.status] = (acc[x.status] || 0) + 1; return acc; }, {});
await setSummary('OUTPUT', {
    platform: 'email-deliverability-verifier',
    totalVerified: items.length,
    byStatus,
    finishedAt: new Date().toISOString(),
});

if (process.env.APIFY_PRINT_SAMPLE === '1') {
    const local = getLocalItems();
    console.log('__TEST_RESULT__:' + JSON.stringify({ count: local.length, byStatus, sample: local[0] || null }));
}

await exitRuntime(`Done: verified ${items.length} email(s) (${JSON.stringify(byStatus)}).`);
