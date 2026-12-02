import { env } from "../env";
import axios from "axios";

export function getSandboxLanguageId(language: string) {
    // try {
    //     const response = await axios.get(`${env.RAPID_API_KEY}/languages`);
    //     const languageData = response.data.find((lang: any) => lang.name === language);
    //     return languageData ? languageData.id : null;
    // } catch (error) {
    //     console.error("Error fetching Judge0 language ID:\n", error);
    //     return null;
    // }

    // instead of fetching from the API, we can use a static mapping for common languages
    const languageMapping = {
        "PYTHON": 71,
        "JAVASCRIPT": 63,
        "JAVA": 62,
    };

    return languageMapping[language.toUpperCase() as keyof typeof languageMapping] || null;
};

export async function submitBatchResult(submissions: any) {
    const options = {
        method: 'POST',
        url: 'https://judge0-extra-ce1.p.rapidapi.com/submissions/batch',
        params: {
            base64_encoded: 'false'
        },
        headers: {
            'x-rapidapi-key': env.RAPID_API_KEY,
            'x-rapidapi-host': 'judge0-extra-ce1.p.rapidapi.com',
            'Content-Type': 'application/json'
        },
        data: { submissions }
    };

    try {
        const { data } = await axios.request(options);
        console.log("Batch submissions data:", data);
        return data;
    } catch (error) {
        console.error(error);
    }
};

export async function pollBatchResult(tokens: string[]) {
    while (true) {
        const options = {
            method: 'GET',
            url: 'https://judge0-extra-ce1.p.rapidapi.com/submissions/batch',
            params: {
                tokens: tokens.join(","),
                base64_encoded: 'true',
                fields: '*'
            },
            headers: {
                'x-rapidapi-key': env.RAPID_API_KEY,
                'x-rapidapi-host': 'judge0-extra-ce1.p.rapidapi.com'
            }
        };

        try {
            const { data } = await axios.request(options);
            console.log("Poll data:", data);
            const results = data.submissions

            const isAllDone = results.every((r: any) => r.status_id !== 1 && r.status_id !== 2);
            if (isAllDone) return results;

            await sleep(1000);
        } catch (error) {
            console.error(error);
        }
    }
};

export function sleep(ms: number) {
    new Promise((resolve) => setTimeout(resolve, ms));
}
