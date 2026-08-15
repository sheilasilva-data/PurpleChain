import { useState } from "react";

import { useWallet } from "@solana/wallet-adapter-react";
import { WalletMultiButton } from "@solana/wallet-adapter-react-ui";

import { registerEvent } from "./services/solana";

type EventData = {
  name: string;
  date: string;
  ticketValue: number;
  participants: number;
  refundPercentage: number;
};

type Screen = "create" | "list" | "cancel" | "refunds";

function App() {
  const {
  publicKey,
  connected,
  sendTransaction,
  signMessage,
} = useWallet();


  const [screen, setScreen] = useState<Screen>("create");

  const [event, setEvent] = useState<EventData | null>(null);

  const [events, setEvents] = useState<EventData[]>([]);

  const [form, setForm] = useState({
    name: "",
    date: "",
    ticketValue: "",
    participants: "",
  });

  const createEvent = async () => {
  console.log("CREATE EVENT FOI CHAMADO");
  console.log("connected:", connected);
  console.log("publicKey:", publicKey?.toBase58());
  console.log("form:", form);

  if (!publicKey || !connected) {
    alert("Conecte a carteira da empresa antes de criar o evento.");
    return;
  }

  if (
    !form.name ||
    !form.date ||
    !form.ticketValue ||
    !form.participants
  ) {
    alert("Preencha todos os campos.");
    return;
  }

  console.log("TESTANDO ASSINATURA DA PHANTOM");

console.log("signMessage disponível:", !!signMessage);

if (!signMessage) {
  alert("signMessage não está disponível na wallet conectada.");
  return;
}

const message = new TextEncoder().encode(
  `RePass - teste de assinatura - ${Date.now()}`
);

try {
  const signedMessage = await signMessage(message);

  console.log(
    "PHANTOM ASSINOU A MENSAGEM:",
    signedMessage
  );

  alert("Phantom funcionando! Mensagem assinada.");
} catch (error) {
  console.error(
    "ERRO NA ASSINATURA DA PHANTOM:",
    error
  );

  alert("A Phantom recusou ou não respondeu à assinatura.");
  return;
}

  const newEvent: EventData = {
    name: form.name,
    date: form.date,
    ticketValue: Number(form.ticketValue),
    participants: Number(form.participants),
    refundPercentage: 100,
  };

  setEvent(newEvent);

  setEvents((currentEvents) => [
    ...currentEvents,
    newEvent,
  ]);

  setScreen("list");

  try {
    console.log("INICIANDO REGISTRO NA SOLANA");

    const signature = await registerEvent(
      publicKey,
      sendTransaction
    );

    console.log("EVENTO REGISTRADO NA SOLANA");
    console.log("SIGNATURE:", signature);

  } catch (error) {
    console.error("ERRO AO REGISTRAR NA SOLANA:", error);
  }
};

  const cancelEvent = () => {
    setScreen("refunds");
  };

  const totalValue = event
    ? event.ticketValue * event.participants
    : 0;

  return (
    <main className="app">
      <header className="header">
  <div>
    <h1>RePass</h1>
    <p>Infraestrutura de reembolso programável</p>
  </div>

  <div className="header-actions">
    <span className="network">
      Solana Devnet
    </span>

    <WalletMultiButton />
  </div>
</header>

      <section className="container">

        {/* TELA 1 — CRIAR EVENTO */}

        {screen === "create" && (
          <div className="card">
            <div className="step">01 / CONFIGURAÇÃO</div>

            {connected && publicKey && (
  <div className="wallet-info">
    <span>WALLET DA EMPRESA</span>

    <strong>
      {publicKey.toBase58().slice(0, 6)}...
      {publicKey.toBase58().slice(-6)}
    </strong>
  </div>
)}

            <h2>Criar evento</h2>

            <p className="description">
              Configure o evento e defina previamente a regra
              de reembolso dos consumidores.
            </p>

            <label>Nome do evento</label>

            <input
              type="text"
              placeholder="Ex.: Festival X"
              value={form.name}
              onChange={(e) =>
                setForm({
                  ...form,
                  name: e.target.value,
                })
              }
            />

            <label>Data do evento</label>

            <input
              type="date"
              value={form.date}
              onChange={(e) =>
                setForm({
                  ...form,
                  date: e.target.value,
                })
              }
            />

            <label>Valor do ingresso</label>

            <input
              type="number"
              placeholder="200"
              value={form.ticketValue}
              onChange={(e) =>
                setForm({
                  ...form,
                  ticketValue: e.target.value,
                })
              }
            />

            <label>Quantidade de participantes</label>

            <input
              type="number"
              placeholder="1247"
              value={form.participants}
              onChange={(e) =>
                setForm({
                  ...form,
                  participants: e.target.value,
                })
              }
            />

            <div className="rule">
              <span>REGRA DE REEMBOLSO</span>

              <strong>
                Evento cancelado → 100% de reembolso
              </strong>
            </div>

            <button onClick={createEvent}>
              Criar evento
            </button>
          </div>
        )}

        {/* TELA 2 — CANCELAMENTO */}

        {/* LISTAGEM DE EVENTOS */}

{screen === "list" && (
  <div className="card">

    <div className="step">02 / EVENTOS</div>

    <h2>Eventos cadastrados</h2>

    <p className="description">
      Eventos configurados pela empresa e suas respectivas
      regras de reembolso.
    </p>

    <div className="event-list">

      {events.map((item, index) => (
        <div className="event-item" key={index}>

          <div className="event-item-header">
            <div>
              <span>EVENTO</span>
              <strong>{item.name}</strong>
            </div>

            <div className="status confirmed">
              ● CONFIRMADO
            </div>
          </div>

          <div className="event-item-info">

            <div>
              <span>Data</span>
              <strong>{item.date}</strong>
            </div>

            <div>
              <span>Participantes</span>
              <strong>
                {item.participants.toLocaleString("pt-BR")}
              </strong>
            </div>

            <div>
              <span>Valor</span>
              <strong>
                R$ {item.ticketValue.toLocaleString("pt-BR", {
                  minimumFractionDigits: 2,
                })}
              </strong>
            </div>

          </div>

          <div className="rule">

            <span>REGRA DE REEMBOLSO</span>

            <strong>
              Cancelamento → {item.refundPercentage}% de reembolso
            </strong>

          </div>

          <button
            onClick={() => {
              setEvent(item);
              setScreen("cancel");
            }}
          >
            Visualizar evento
          </button>

        </div>
      ))}

    </div>

    <button
      className="secondary"
      onClick={() => setScreen("create")}
    >
      + Criar novo evento
    </button>

  </div>
)}

        {screen === "cancel" && event && (
          <div className="card">
            <div className="step">02 / ACIONAMENTO</div>

            <h2>{event.name}</h2>

            <div className="status confirmed">
              ● EVENTO CONFIRMADO
            </div>

            <div className="event-info">

              <div>
                <span>Data</span>
                <strong>{event.date}</strong>
              </div>

              <div>
                <span>Participantes</span>
                <strong>
                  {event.participants.toLocaleString("pt-BR")}
                </strong>
              </div>

              <div>
                <span>Valor protegido</span>
                <strong>
                  R$ {totalValue.toLocaleString("pt-BR", {
                    minimumFractionDigits: 2,
                  })}
                </strong>
              </div>

            </div>

            <div className="rule">
              <span>REGRA CONFIGURADA</span>

              <strong>
                Cancelamento → 100% de reembolso
              </strong>
            </div>

            <button
              className="danger"
              onClick={cancelEvent}
            >
              Cancelar evento
            </button>
          </div>
        )}

        {/* TELA 3 — REEMBOLSOS */}

        {screen === "refunds" && event && (
          <div className="card">

            <div className="step">03 / REEMBOLSOS</div>

            <div className="status cancelled">
              ✓ EVENTO CANCELADO
            </div>

            <h2>Reembolsos — {event.name}</h2>

            <p className="description">
              A condição configurada foi acionada e os
              consumidores possuem direito ao reembolso.
            </p>

            <div className="refund-summary">

              <div>
                <span>Elegíveis</span>
                <strong>
                  {event.participants.toLocaleString("pt-BR")}
                </strong>
              </div>

              <div>
                <span>Processados</span>
                <strong>
                  {event.participants.toLocaleString("pt-BR")}
                </strong>
              </div>

              <div>
                <span>Total</span>
                <strong>
                  R$ {totalValue.toLocaleString("pt-BR", {
                    minimumFractionDigits: 2,
                  })}
                </strong>
              </div>

            </div>

            <div className="execution">

              <div>✓ Evento identificado como cancelado</div>

              <div>✓ Regra de 100% identificada</div>

              <div>✓ Direitos elegíveis identificados</div>

              <div>✓ Reembolso processado</div>

            </div>

            <div className="success">
              <strong>✓ Reembolsos concluídos</strong>

              <span>
                A execução será registrada na Solana.
              </span>
            </div>

            <button onClick={() => setScreen("create")}>
              Criar novo evento
            </button>

          </div>
        )}

      </section>
    </main>
  );
}

export default App;