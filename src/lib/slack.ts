export async function postSurveyReminder(): Promise<boolean> {
  const token = process.env.SLACK_BOT_TOKEN;
  const channel = process.env.SLACK_CHANNEL_ID;
  const appUrl = process.env.NEXT_PUBLIC_APP_URL || "https://your-app.vercel.app";

  if (!token || !channel) {
    console.error("Missing SLACK_BOT_TOKEN or SLACK_CHANNEL_ID");
    return false;
  }

  const now = new Date();
  const monthName = now.toLocaleString("en-US", {
    month: "long",
    year: "numeric",
  });

  const response = await fetch("https://slack.com/api/chat.postMessage", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      channel,
      blocks: [
        {
          type: "header",
          text: {
            type: "plain_text",
            text: `Retirement App Feedback - ${monthName}`,
          },
        },
        {
          type: "section",
          text: {
            type: "mrkdwn",
            text: "Hey team! It's time for your monthly Retirement App feedback. Your input helps us prioritize improvements.\n\nIt takes less than 60 seconds and you can stay anonymous.",
          },
        },
        {
          type: "actions",
          elements: [
            {
              type: "button",
              text: {
                type: "plain_text",
                text: "Take the Survey",
              },
              url: `${appUrl}/survey`,
              style: "primary",
            },
            {
              type: "button",
              text: {
                type: "plain_text",
                text: "View Dashboard",
              },
              url: `${appUrl}/dashboard`,
            },
          ],
        },
      ],
    }),
  });

  const data = await response.json();
  if (!data.ok) {
    console.error("Slack API error:", data.error);
    return false;
  }

  return true;
}
