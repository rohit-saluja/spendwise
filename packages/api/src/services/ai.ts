import OpenAI from "openai";

interface SpendingSummary {
  totalSpent: number;
  byCategory: Array<{ name: string; total: number }>;
  transactionCount: number;
}

export class AIService {
  private client: OpenAI;

  constructor(apiKey: string) {
    this.client = new OpenAI({ apiKey });
  }

  async generateSpendingInsights(
    summary: SpendingSummary,
    previousMonthSummary?: SpendingSummary
  ): Promise<string> {
    const prompt = `You are a personal finance advisor. Analyze this monthly spending data and provide 3-5 actionable insights.

Current Month:
- Total spent: $${summary.totalSpent.toFixed(2)}
- Transaction count: ${summary.transactionCount}
- Spending by category:
${summary.byCategory.map((c) => `  - ${c.name}: $${c.total.toFixed(2)}`).join("\n")}

${
  previousMonthSummary
    ? `Previous Month:
- Total spent: $${previousMonthSummary.totalSpent.toFixed(2)}
- Spending by category:
${previousMonthSummary.byCategory.map((c) => `  - ${c.name}: $${c.total.toFixed(2)}`).join("\n")}`
    : ""
}

Provide insights in JSON format:
{
  "insights": [
    { "type": "warning|tip|achievement", "title": "Short title", "description": "Detailed insight" }
  ],
  "overallAssessment": "Brief overall assessment"
}`;

    const response = await this.client.chat.completions.create({
      model: "gpt-4o-mini",
      max_tokens: 1024,
      messages: [{ role: "user", content: prompt }],
    });

    return response.choices[0]?.message?.content || "";
  }

  async categorizeTransaction(merchant: string, amount: string): Promise<string> {
    const response = await this.client.chat.completions.create({
      model: "gpt-4o-mini",
      max_tokens: 100,
      messages: [
        {
          role: "user",
          content: `Categorize this transaction into one of these categories: Food & Dining, Transportation, Shopping, Entertainment, Bills & Utilities, Health, Education, Travel, Groceries, Housing, Personal, Other.

Merchant: ${merchant}
Amount: $${amount}

Reply with ONLY the category name, nothing else.`,
        },
      ],
    });

    return (response.choices[0]?.message?.content || "Other").trim();
  }

  async scanReceipt(imageBase64: string): Promise<{
    amount: string | null;
    merchant: string | null;
    date: string | null;
    items: string[];
  }> {
    const response = await this.client.chat.completions.create({
      model: "gpt-4o",
      max_tokens: 1024,
      messages: [
        {
          role: "user",
          content: [
            {
              type: "image_url",
              image_url: {
                url: `data:image/jpeg;base64,${imageBase64}`,
              },
            },
            {
              type: "text",
              text: `Extract the following from this receipt image and return as JSON:
{
  "amount": "total amount as string (e.g. '25.99')",
  "merchant": "store/restaurant name",
  "date": "date in YYYY-MM-DD format if visible, null otherwise",
  "items": ["list of line items if visible"]
}
Return ONLY valid JSON.`,
            },
          ],
        },
      ],
    });

    const text = response.choices[0]?.message?.content || "{}";
    try {
      return JSON.parse(text);
    } catch {
      return { amount: null, merchant: null, date: null, items: [] };
    }
  }
}
