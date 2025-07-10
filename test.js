let finalURL = new URL('https://api.cognitive.microsofttranslator.com/translate'); // need to add the 'translate' and params
finalURL.search = new URLSearchParams({
    'api-version': '3.0',
    'from': 'en',
    'to': 'zh'
}).toString();
let location = "eastasia";
import {pinyin, addDict, segment} from './node_modules/pinyin-pro/dist/index.mjs';

console.log(segment('hi'))