import OpenAI from "openai";

const apiKey = process.env.OPENAI_API_KEY;

const openai = new OpenAI({
	apiKey: apiKey,
});

const response = openai.responses.create({
	model: "gpt-5-nano",
	input: "write a home page content for multisoft solutions. Bengaluru",
	store: true,
});

response.then((result) => console.log(result.output_text));
