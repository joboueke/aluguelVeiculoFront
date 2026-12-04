
import { useState } from 'react';
import { useOutletContext } from 'react-router';
import type { UsuarioApi } from '../../services/auth';

type Tab = 'personal' | 'security' | 'preferences';

function Field({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <label className="form-label">{label}</label>
      <input
        className="form-input"
        aria-label={label}
        value={value}
        readOnly
        style={{
          background: '#F8FAFC',
          color: '#64748B',
        }}
      />
    </div>
  );
}

export default function Profile() {
  const usuario = useOutletContext<UsuarioApi>();
  const [tab, setTab] = useState<Tab>('personal');

  const nome = usuario.usuario_nome;
  const email = usuario.usuario_email;

  const iniciais = nome
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map(palavra => palavra.charAt(0).toUpperCase())
    .join('');

  const dataCadastro = new Date(usuario.usuario_criado);

  const cadastroFormatado = Number.isNaN(dataCadastro.getTime())
    ? 'Não informado'
    : dataCadastro.toLocaleDateString('pt-BR');

  const tabs: { key: Tab; label: string }[] = [
    { key: 'personal', label: 'Dados pessoais' },
    { key: 'security', label: 'Segurança' },
    { key: 'preferences', label: 'Preferências' },
  ];

  const tituloSecao = {
    fontFamily: "'Plus Jakarta Sans', sans-serif",
    fontSize: 14,
    fontWeight: 700,
    color: '#0EA5E9',
    textTransform: 'uppercase' as const,
    letterSpacing: '0.06em',
    marginBottom: 20,
  };

  return (
    <div
      style={{
        background: '#F8FAFC',
        minHeight: 'calc(100vh - 64px)',
        padding: '40px 24px 64px',
      }}
    >
      <div style={{ maxWidth: 820, margin: '0 auto' }}>

        {/* Cabeçalho do perfil */}
        <div
          className="card"
          style={{
            padding: 28,
            marginBottom: 28,
            display: 'flex',
            alignItems: 'center',
            gap: 24,
            flexWrap: 'wrap',
          }}
        >
          <div
            style={{
              width: 80,
              height: 80,
              borderRadius: '50%',
              background: 'linear-gradient(135deg, #0EA5E9, #1E3A5F)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: 28,
              fontWeight: 800,
              color: '#fff',
              flexShrink: 0,
            }}
          >
            {iniciais}
          </div>

          <div style={{ flex: 1 }}>
            <h1
              style={{
                fontSize: 22,
                fontWeight: 800,
                color: '#1F2937',
                marginBottom: 4,
              }}
            >
              {nome}
            </h1>

            <p style={{ fontSize: 14, color: '#64748B', marginBottom: 12 }}>
              {email}
            </p>

            <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
              <span
                style={{
                  background: '#EFF6FF',
                  color: '#0369A1',
                  padding: '4px 12px',
                  borderRadius: 20,
                  fontSize: 12,
                  fontWeight: 600,
                }}
              >
                Cliente
              </span>

              <span
                style={{
                  background: usuario.usuario_ativo ? '#DCFCE7' : '#FEE2E2',
                  color: usuario.usuario_ativo ? '#15803D' : '#DC2626',
                  padding: '4px 12px',
                  borderRadius: 20,
                  fontSize: 12,
                  fontWeight: 600,
                }}
              >
                {usuario.usuario_ativo ? 'Conta ativa' : 'Conta inativa'}
              </span>
            </div>
          </div>
        </div>

        {/* Abas */}
        <div
          style={{
            display: 'flex',
            gap: 4,
            marginBottom: 24,
            borderBottom: '1px solid #E2E8F0',
            overflowX: 'auto',
          }}
        >
          {tabs.map(t => (
            <button
              key={t.key}
              onClick={() => setTab(t.key)}
              style={{
                padding: '10px 18px',
                borderRadius: '8px 8px 0 0',
                border: 'none',
                background: tab === t.key ? '#1E3A5F' : 'transparent',
                color: tab === t.key ? '#fff' : '#64748B',
                fontWeight: 600,
                fontSize: 13,
                cursor: 'pointer',
                whiteSpace: 'nowrap',
              }}
            >
              {t.label}
            </button>
          ))}
        </div>

        {/* Dados pessoais */}
        {tab === 'personal' && (
          <div className="fade-in">

            <div className="card" style={{ padding: 28, marginBottom: 20 }}>
              <h2 style={tituloSecao}>Informações pessoais</h2>

              <div
                className="profile-grid"
                style={{
                  display: 'grid',
                  gridTemplateColumns: '1fr 1fr',
                  gap: 16,
                }}
              >
                <Field label="Nome completo" value={nome} />
                <Field label="E-mail" value={email} />
                <Field label="Tipo de usuário" value="Cliente" />
                <Field label="Data de cadastro" value={cadastroFormatado} />
                <Field label="CPF" value="Indisponível" />
                <Field label="Telefone" value="Indisponível" />
                <Field label="Data de nascimento" value="Indisponível" />
              </div>

              <p style={{ fontSize: 13, color: '#64748B', marginTop: 20 }}>
                A edição dos dados pessoais ainda não está disponível.
              </p>
            </div>

            {/* Habilitação */}
            <div className="card" style={{ padding: 28, marginBottom: 20 }}>
              <h2 style={tituloSecao}>Habilitação (CNH)</h2>

              <div
                className="profile-grid"
                style={{
                  display: 'grid',
                  gridTemplateColumns: '1fr 1fr',
                  gap: 16,
                }}
              >
                <Field label="Número da CNH" value="Indisponível" />
                <Field label="Validade da CNH" value="Indisponível" />
              </div>

              <p style={{ fontSize: 13, color: '#64748B', marginTop: 20 }}>
                Os dados de habilitação ainda não estão integrados ao perfil.
              </p>
            </div>

            {/* Endereço */}
            <div className="card" style={{ padding: 28 }}>
              <h2 style={tituloSecao}>Endereço</h2>

              <p style={{ fontSize: 14, color: '#64748B' }}>
                O cadastro de endereço ainda não está disponível.
              </p>
            </div>

          </div>
        )}

        {/* Segurança */}
        {tab === 'security' && (
          <div className="fade-in">

            <div className="card" style={{ padding: 28, marginBottom: 20 }}>
              <h2 style={tituloSecao}>Alterar senha</h2>

              <p style={{ fontSize: 14, color: '#64748B', lineHeight: 1.7 }}>
                A alteração de senha ainda não está disponível nesta versão
                do sistema.
              </p>
            </div>

            <div className="card" style={{ padding: 28 }}>
              <h2 style={tituloSecao}>Sessão atual</h2>

              <p style={{ fontSize: 14, color: '#15803D', fontWeight: 600 }}>
                ✓ Você está autenticado neste navegador.
              </p>

              <p style={{ fontSize: 13, color: '#64748B', marginTop: 12 }}>
                O gerenciamento de outras sessões ainda não está disponível.
              </p>
            </div>

          </div>
        )}

        {/* Preferências */}
        {tab === 'preferences' && (
          <div className="fade-in">

            <div className="card" style={{ padding: 28, marginBottom: 20 }}>
              <h2 style={tituloSecao}>Notificações</h2>

              <p style={{ fontSize: 14, color: '#64748B', lineHeight: 1.7 }}>
                A configuração de notificações por e-mail e SMS ainda
                não está disponível.
              </p>
            </div>

            <div className="card" style={{ padding: 28 }}>
              <h2 style={tituloSecao}>Preferências de locação</h2>

              <p style={{ fontSize: 14, color: '#64748B', lineHeight: 1.7 }}>
                O armazenamento das preferências de locação ainda
                não está disponível.
              </p>
            </div>

          </div>
        )}

      </div>

      <style>{`
        @media (max-width: 640px) {
          .profile-grid {
            grid-template-columns: 1fr !important;
          }
        }
      `}</style>
    </div>
  );
}
