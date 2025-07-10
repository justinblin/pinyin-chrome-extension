import {pinyin, addDict, segment} from './node_modules/pinyin-pro/dist/index.mjs';
import ModernChineseDict from './node_modules/@pinyin-pro/data/dist/modern.mjs';
addDict(ModernChineseDict);

import azure_translation_api_key from '/API_KEY.js';

let key = azure_translation_api_key;

let finalURL = new URL('https://api.cognitive.microsofttranslator.com/translate'); // need to add the 'translate' and params
finalURL.search = new URLSearchParams({
    'api-version': '3.0',
    'from': 'zh',
    'to': 'en'
}).toString();
let location = "eastasia";

function generateTraceId() { // unique identifier, can't use uuid module bcs weird conflicts with Node.js vs Chrome Extensions
    const timestamp = Date.now().toString(16);
    const random = Math.random().toString(16).substring(2);
    return `${timestamp}-${random}`.substring(0, 36);
}

async function translateText(text) { // can't use axios to access azure translator bcs Node.js vs Chrome Extension conflicts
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
                text: text
            }])
        });
        const raw_data = await response.json();
        const returnedJson = JSON.stringify(raw_data, null, 4)
        const translatedText = raw_data[0].translations[0].text
        // console.log(`returned json: ${returnedJson}`);
        console.log(`translated text: ${translatedText}`);
        return translatedText;
    }
    catch (e) {
        console.log(`Error: ${e}`)
        throw e;
    }
}

async function checkCacheTranslateText(chinese_text) {
    // check cache
    let cachedTranslation = await chrome.storage.local.get(`chinese_${chinese_text}`);
    cachedTranslation = cachedTranslation[`chinese_${chinese_text}`];

    // if we found it in the cache
    if (cachedTranslation !== undefined) {
        console.log(`found cached translation chinese_${chinese_text} : ${cachedTranslation}`)
        return cachedTranslation;
    }
    // if it's not in the cache, need to translate and add to cache
    else {
        // if there's an old pair in the curr idx, clear the old chinese -> english pair
        let oldChinese = await chrome.storage.local.get(`idx_${cacheIndex}`);
        oldChinese = oldChinese[`idx_${cacheIndex}`];
        if (oldChinese !== undefined) {
            await chrome.storage.local.remove(`chinese_${oldChinese}`);
            console.log(`deleted old pair chinese_${oldChinese} to english`);
        }

        // replace old idx -> chinese pair w/ new pair
        let english_text = await translateText(chinese_text);
        await chrome.storage.local.set({
            [`idx_${cacheIndex}`]:chinese_text
        });
        console.log(`cached idx_${cacheIndex}: ${chinese_text}`);

        // add new chinese -> english pair
        await chrome.storage.local.set({
            [`chinese_${chinese_text}`]:english_text
        });
        console.log(`cached chinese_${chinese_text}: ${english_text}`);
        cacheIndex++;
        cacheIndex %= cacheLimit;

        await chrome.storage.local.set({
            'cacheIndex': cacheIndex
        });

        return english_text;
    }
}

console.log('start running background service worker');

let chinese_text = '没有选择任何内容';
let pinyin_text = 'méiyǒu xuǎnzé rènhé nèiróng';
let segments = '';
let english_text = ''; // forced it to finish translating right before info can be sent to popup so it won't send empty english
    // also this way it won't translate selected text if you don't open the extension to read it, saving tokens
let hasChinese = true;
let cacheIndex = 0; // store/retrieve cache index so it doesn't reset if the service worker goes to sleep or the extension resets
(async () => {
    cacheIndex = await chrome.storage.local.get('cacheIndex');
    cacheIndex = cacheIndex.cacheIndex;
    if (cacheIndex === undefined) {
        cacheIndex = 0;
    }
    else {
        console.log(`retrieved cache index ${cacheIndex} from storage`);
    }
})();
const cacheLimit = 3000;

chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
    console.log('background service worker received message:');
    console.log(message);

    if (message.task === 'store selected text' && message.from === 'content-script') {
        try {
            if (message.selectedText.length > 500) {
                throw new Error(`selected text too long, ${message.selectedText.length} characters`)
            }
            chinese_text = message.selectedText;

            pinyin_text = chinese_text;
            segments = segment(message.selectedText); // seperate by each chinese phrase

            // try to do pinyin only on the chinese text AKA preserve english text
            hasChinese = false;
            for (let idx = 0; idx < segments.length; idx++) {
                if (segments[idx].origin != segments[idx].result) { // if the current section IS chinese AKA pinyin returns smth different
                    let temp = segments[idx].result+' '
                    if (idx != 0 && segments[idx-1].origin == segments[idx-1].result) { // if the prev space was english, add a space in front (always add a space behind for all the chinese)
                        temp = ' '+segments[idx].result+' '
                    }

                    pinyin_text = pinyin_text.replace(segments[idx].origin, temp); // put the pinyin in the right place

                    hasChinese = true;
                }
            }

            sendResponse({
                'response': 'selected text successfully stored'
            });
        }
        catch (e) {
            sendResponse({
                'response': e.toString()
            })
            console.error(e);
            chinese_text = '选择内容太长';
            pinyin_text = 'xuǎnzé nèiróng tài cháng';
            english_text = '';
        }
    }
    else if (message.task === 'popup' && message.from === 'popup') {
        (async () => { // make the sure it doesn't send the english var to the popup before translation is finished
            try {
                // only translate if detect Chinese text, otherwise don't waste the tokens

                // if the text has chinese
                    // check if the current translation is in the cache (500 recent translations)
                        // use the cache
                    // if not in the cache
                        // do the translation
                        // add the translated text to the cache
                // if not, just send the original text to the popup

                if (hasChinese == true) {
                    english_text = await checkCacheTranslateText(chinese_text);
                }
                else {
                    english_text = chinese_text;
                    console.log(`no chinese detected in "${chinese_text}"`)
                }

                sendResponse({
                    'response': 'sending chinese and pinyin',
                    'chinese_text': chinese_text,
                    'pinyin_text': pinyin_text,
                    'segments': segments,
                    'english_text': english_text
                });
            }
            catch (e) {
                sendResponse({
                    'response': e.toString()
                })
                console.error(e);
            }
        })();
    }
    else if (message.task === 'translate page' && message.from === 'popup') {
        (async () => {
            try {
                // popup send message here (set popup to 'loading...')
                    // here send message to content script
                        // content script respond with allText
                        // here translate allText and replace in the html
                    // here send another message to content script
                        // content script display translated text
                        // content script respond OK
                    // here respond OK to popup (tell popup stop 'loading...')

                let queryOptions = { active: true, lastFocusedWindow: true };
                let [activeTab] = await chrome.tabs.query(queryOptions); // brackets are for unpacking, like the braces for objects

                let response = await chrome.tabs.sendMessage(activeTab.id, {
                    'from': 'service-worker',
                    'task': 'get all text'
                });

                let textList = response.textList;

                if (textList.length > 200) {
                    throw new Error(`webpage too long, ${textList.length} text nodes`);
                }

                // console.log(textList);
                let translatedTextList = []; // list of cached or translated (not include text w/o chinese)
                for (let idx = 0; idx < textList.length; idx++) {
                    // check if current in textList has chinese
                    let segments = segment(textList[idx]);
                    let hasChinese = false;
                    segments.forEach((elem) => {
                        if (elem.origin !== elem.result) {
                            hasChinese = true;
                        }
                    });

                    if (textList[idx].length > 600) {
                        throw new Error(`current text node too long, ${textList[idx].length} characters`)
                    }

                    let currEnglishText = '';
                    if (hasChinese) { // if the current has chinese
                        currEnglishText = await checkCacheTranslateText(textList[idx]);
                        translatedTextList.push([textList[idx], currEnglishText]);
                    }
                }
                // console.log(translatedTextList);

                // replace all the translated text in the html
                let translatedHTML = response.allHTML;
                for (let idx = 0; idx < translatedTextList.length; idx++) {
                    translatedHTML = translatedHTML.replace(translatedTextList[idx][0], translatedTextList[idx][1])
                }

                // send translated/replaced html to content script
                response = await chrome.tabs.sendMessage(activeTab.id, {
                    'from': 'service-worker',
                    'task': 'display translated html',
                    'translatedHTML': translatedHTML
                });

                // respond to popup to inform results
                sendResponse({
                    'response': response.response
                });

                // mutation manager, content script sends to here
                    // here translates
                    // here respond with translated text
            }
            catch (e) {
                sendResponse({
                    'response': e.toString()
                })
                console.error(e);
            }
        })();
    }
    else {
        throw new Error('service worker received unknown message');
    }
    
    return true; // keep connection open until send response (only for async?)
})