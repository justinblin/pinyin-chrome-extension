let finalURL = new URL('https://api.cognitive.microsofttranslator.com/translate'); // need to add the 'translate' and params
finalURL.search = new URLSearchParams({
    'api-version': '3.0',
    'from': 'en',
    'to': 'zh'
}).toString();
let location = "eastasia";

function generateTraceId() {
    const timestamp = Date.now().toString(16);
    const random = Math.random().toString(16).substring(2);
    return `${timestamp}-${random}`.substring(0, 36);
}

async function translateText() {
    console.log('start translate');
    try {
        const response = await fetch(finalURL, {
            method: 'POST',
            headers: {
                'Ocp-Apim-Subscription-Key': key,
                'Ocp-Apim-Subscription-Region': location,
                'Content-type': 'application/json',
                'X-ClientTraceId': generateTraceId()
            },
            body: JSON.stringify([{
                text: 'I would really like to drive your car around the block a few times!'
            }])
        });
        const data = await response.json();
        const translation = JSON.stringify(data)
        console.log(translation);
        return translation;
    }
    catch (e) {
        console.log(`Error: ${e}`)
        throw e;
    }
}

translateText()