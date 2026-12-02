const fs = require('fs');
const path = require('path');
const https = require('https');

const token =process.env.REACT_APP_TEMP_TOKEN || "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJodHRwOi8vc2NoZW1hcy54bWxzb2FwLm9yZy93cy8yMDA1LzA1L2lkZW50aXR5L2NsYWltcy9uYW1laWRlbnRpZmllciI6IjMzMDQzIiwiaHR0cDovL3NjaGVtYXMueG1sc29hcC5vcmcvd3MvMjAwNS8wNS9pZGVudGl0eS9jbGFpbXMvbmFtZSI6InZpZXRkZXZwaWNvIiwiaHR0cDovL3NjaGVtYXMueG1sc29hcC5vcmcvd3MvMjAwNS8wNS9pZGVudGl0eS9jbGFpbXMvZW1haWxhZGRyZXNzIjoidmlldG5nLjEwMEBnbWFpbC5jb20iLCJBc3BOZXQuSWRlbnRpdHkuU2VjdXJpdHlTdGFtcCI6IjIzWEI0TEJBN0daRUJOWUxZR1k3UklBT01OQjZaSldHIiwiaHR0cDovL3NjaGVtYXMubWljcm9zb2Z0LmNvbS93cy8yMDA4LzA2L2lkZW50aXR5L2NsYWltcy9yb2xlIjpbIlF14bqjbiB0cuG7iyBo4buHIHRo4buRbmciLCJDaMOtbmggc8OhY2ggaG9hIGjhu5NuZyJdLCJodHRwOi8vd3d3LmFzcG5ldGJvaWxlcnBsYXRlLmNvbS9pZGVudGl0eS9jbGFpbXMvdGVuYW50SWQiOiIxIiwianRpIjoiOTI3YzU1ZTktZDU0MC00ZTU1LTg5ZWEtNDMyZWFhMTY4ODZhIiwiaWF0IjoxNzgyMDk0OTIyLCJTZXNzaW9uVHlwZUlkIjoiMSIsIlNlc3Npb25JZCI6IjEyMjYiLCJPdUNvZGUiOiJTVEFGRiIsIm5iZiI6MTc4MjA5NDkyMiwiZXhwIjoxNzgyMTgxMzIyLCJpc3MiOiJQaWNvU29sdXRpb25fTkxHQ1JNIiwiYXVkIjoiUGljb1NvbHV0aW9uX05MR0NSTSJ9.nniA3aZpetWyGQncg27S2ZWGArjJzLDHd9dF3Us3n9k"
const translationPath = path.join(__dirname, '../src/translation.json');
const translationData = JSON.parse(fs.readFileSync(translationPath, 'utf8'));

const enWebLabel = translationData.en.WebLabel;
const viWebLabel = translationData.vi.WebLabel;

const sleep = (ms) => new Promise(resolve => setTimeout(resolve, ms));

function updateLanguageText(languageName, key, value) {
  return new Promise((resolve, reject) => {
    const postData = JSON.stringify({
      languageName: languageName,
      sourceName: "WebLabel",
      key: key,
      value: value
    });

    const options = {
      hostname: 'bookingtest-api.namlongvn.com',
      port: 443,
      path: '/api/services/app/Language/UpdateLanguageText',
      method: 'PUT',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json',
        'Content-Length': Buffer.byteLength(postData)
      }
    };

    const req = https.request(options, (res) => {
      let responseBody = '';
      res.on('data', (chunk) => {
        responseBody += chunk;
      });

      res.on('end', () => {
        resolve({
          statusCode: res.statusCode,
          body: responseBody
        });
      });
    });

    req.on('error', (err) => {
      reject(err);
    });

    req.write(postData);
    req.end();
  });
}

async function run() {
  const keys = Object.keys(viWebLabel);
  console.log(`Starting synchronization for ${keys.length} keys in both vi and en (Total ${keys.length * 2} requests)...`);
  
  let successCount = 0;
  let failureCount = 0;

  for (let i = 0; i < keys.length; i++) {
    const key = keys[i];
    const viVal = viWebLabel[key];
    const enVal = enWebLabel[key] || ''; // Fallback if missing, though they shouldn't be

    const targets = [
      { lang: 'vi', val: viVal },
      { lang: 'en', val: enVal }
    ];

    for (const target of targets) {
      const { lang, val } = target;
      console.log(`[${i + 1}/${keys.length}] Syncing ${key} (${lang})...`);
      
      try {
        const response = await updateLanguageText(lang, key, val);
        
        if (response.statusCode === 401 || response.statusCode === 403) {
          console.error('\n=========================================');
          console.error('Token hết hạn hoặc không hợp lệ');
          console.error(`Status code: ${response.statusCode}`);
          console.error(`Response body: ${response.body}`);
          console.error('=========================================\n');
          process.exit(1);
        }

        if (response.statusCode >= 200 && response.statusCode < 300) {
          console.log(`  -> Success: ${response.statusCode}`);
          successCount++;
        } else {
          console.error(`  -> Failed (status: ${response.statusCode}): ${response.body}`);
          failureCount++;
        }
      } catch (err) {
        console.error(`  -> Error executing request: ${err.message}`);
        failureCount++;
      }

      // 150ms delay between requests
      await sleep(150);
    }
  }

  console.log('\n=========================================');
  console.log('Synchronization Complete!');
  console.log(`Total Success: ${successCount}`);
  console.log(`Total Failures: ${failureCount}`);
  console.log('=========================================\n');
}

run().catch(err => {
  console.error('Fatal error during sync process:', err);
  process.exit(1);
});
