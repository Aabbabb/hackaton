const https = require('https');

const apiKey = "AIzaSyABEDE1FxhGVlXEyRf-C5DfuDML2TOG0Q4";

const options = {
    hostname: 'generativelanguage.googleapis.com',
    path: `/v1beta/models?key=${apiKey}`,
    method: 'GET',
    headers: {
        'Content-Type': 'application/json'
    }
};

const req = https.request(options, (res) => {
    console.log(`STATUS: ${res.statusCode}`);
    let data = '';
    res.on('data', (chunk) => {
        data += chunk;
    });
    res.on('end', () => {
        try {
            const json = JSON.parse(data);
            if (json.models) {
                const flashModels = json.models.filter(m => m.name.includes('flash'));
                if (flashModels.length > 0) {
                    flashModels.forEach(m => console.log(m.name));
                } else {
                    console.log("No flash models found. Listing all:");
                    json.models.forEach(m => console.log(m.name));
                }
            } else {
                console.log(JSON.stringify(json, null, 2));
            }
        } catch (e) {
            console.log(data);
        }
    });
});

req.on('error', (error) => {
    console.error(error);
});

req.end();
