import express from "express";
import { GeminiScraper } from "./src/index.js";

const app = express();

app.use(express.json());

app.post("/generate-image", async (req, res) => {

    try {

        const prompt = req.body.prompt;

        console.log("Prompt received:");
        console.log(prompt);

        const scraper = new GeminiScraper();

        await scraper.initialize();

        const result =
            await scraper.downloadImage(prompt);

        await scraper.close();

        res.json(result);

    } catch (err) {

        console.error(err);

        res.status(500).json({
            success: false,
            error: err.message
        });

    }

});

app.listen(3000, () => {

    console.log(
        "Gemini API listening on port 3000"
    );

});