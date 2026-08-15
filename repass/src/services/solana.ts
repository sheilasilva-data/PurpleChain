import {
  Connection,
  PublicKey,
  SystemProgram,
  Transaction,
} from "@solana/web3.js";

const DEVNET_URL = "https://api.devnet.solana.com";

export const connection = new Connection(
  DEVNET_URL,
  "confirmed"
);

export async function registerEvent(
  walletPublicKey: PublicKey,
  sendTransaction: (
    transaction: Transaction,
    connection: Connection
  ) => Promise<string>
) {
  console.log("1 - CRIANDO TRANSAÇÃO");

  const transaction = new Transaction();

  console.log("2 - BUSCANDO BLOCKHASH");

  const { blockhash, lastValidBlockHeight } =
    await connection.getLatestBlockhash("confirmed");

  console.log("3 - BLOCKHASH RECEBIDO");

  transaction.recentBlockhash = blockhash;
  transaction.feePayer = walletPublicKey;

  transaction.add(
    SystemProgram.transfer({
      fromPubkey: walletPublicKey,
      toPubkey: walletPublicKey,
      lamports: 1,
    })
  );

  console.log("4 - TRANSAÇÃO MONTADA");
  console.log("feePayer:", walletPublicKey.toBase58());

  console.log("5 - ENVIANDO PARA PHANTOM");

  const signature = await sendTransaction(
    transaction,
    connection
  );

  console.log("6 - PHANTOM RETORNOU");
  console.log("SIGNATURE:", signature);

  console.log("7 - CONFIRMANDO NA SOLANA");

  await connection.confirmTransaction(
    {
      signature,
      blockhash,
      lastValidBlockHeight,
    },
    "confirmed"
  );

  console.log("8 - TRANSAÇÃO CONFIRMADA");

  return signature;
}