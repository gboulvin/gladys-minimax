# MiniMax

Use [MiniMax](https://www.minimax.io) models as the AI behind your Gladys assistant (chat, intent routing, scenes, weekly digest). Cloud service: an internet connection and a MiniMax API key are required.

## Installation

1. In Gladys, open **Integrations**, then the external integrations store.
2. Search for **MiniMax** and click **Install**.
3. Wait for the container to start.

## Configuration

In the **Configuration** tab, paste your **API key** (created on the MiniMax platform), pick the **region** (international or China), then the **model** and the **fast model** (used to route requests). Click **Test the connection**. Then, in Gladys' AI settings, select MiniMax as the AI provider.

## Usage

Once selected, every AI request of your Gladys instance goes to MiniMax. This integration has no devices, scene triggers, scene actions or widgets: Gladys offers none for AI providers.

## Privacy

MiniMax sees your chat messages, the conversation history and the states of the devices the assistant reads. Only select it if you accept this. The API key is stored by Gladys and never written to the logs.
