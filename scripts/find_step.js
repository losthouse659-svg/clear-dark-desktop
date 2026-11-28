const fs = require('fs');
const text = fs.readFileSync('C:/Users/Lokas/.gemini/antigravity/brain/c48aea4b-6dd3-46e8-95e1-5cd7fc364ec0/.system_generated/logs/transcript.jsonl', 'utf8');
const lines = text.split('\n');
for (const line of lines) {
  if (line.includes('"step_index":590') || line.includes('"step_index":592') || line.includes('"step_index":594')) {
    console.log(line);
  }
}
