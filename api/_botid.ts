import { checkBotId } from 'botid/server'

/** Vercel BotID verdict. Off Vercel it always says human unless BOTID_DEV_BYPASS=BAD-BOT simulates a bot. */
export async function isBot(): Promise<boolean> {
  const bypass = process.env.BOTID_DEV_BYPASS === 'BAD-BOT' ? 'BAD-BOT' : 'HUMAN'
  const verdict = await checkBotId({ developmentOptions: { bypass } })
  return verdict.isBot
}
