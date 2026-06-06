import fs from "fs";
import axios from "axios";
import path from "path";

// const promptFilePath = path.join(
//     "E:",
//     "JS_PROJECTS",
//     "DIRECTOR_AGENT",
//     "medical-video-agent",
//     "projects",
//     "general_anesthesia_20260605_195119",
//     "prompt.json"
// );
const promptPath = process.argv[2];
console.log("Prompt File:", promptPath);
const rawData = fs.readFileSync(promptPath, "utf-8");
const data = JSON.parse(rawData);

// 👇 IMPORTANT FIX
const prompts = data.scenes;

console.log("Topic:", data.topic);
console.log("Total prompts:", prompts.length);

const API_URL = "http://localhost:3000/generate-image";

async function sendPrompt(scene) {
    try {
        const response = await axios.post(API_URL, {
            prompt: scene.image_prompt
        });

        return response.data;
    } catch (err) {
        console.error("Error:", err.message);
        return null;
    }
}

async function runSequentially() {
    for (let i = 0; i < prompts.length; i++) {
        const scene = prompts[i];

        console.log(`\n➡ Scene ${scene.scene_number}/${prompts.length}`);
        console.log(scene.visual_description);

        const result = await sendPrompt(scene);

        console.log("✔ Done:", result);

        await new Promise(r => setTimeout(r, 1000));
    }

    console.log("\n🎉 All scenes processed!");
}

runSequentially();