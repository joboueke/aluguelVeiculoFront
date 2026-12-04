
import { useState } from 'react';
import { Link, useNavigate } from 'react-router';
import { authApi } from '../services/auth';

export default function Register() {
  const navigate = useNavigate();

  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
  });

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [apiError, setApiError] = useState('');

  function set(field: keyof typeof form, value: string) {
    setForm(f => ({ ...f, [field]: value }));
    setApiError('');

    if (errors[field]) {
      setErrors(e => {
        const n = { ...e };
        delete n[field];
        return n;
      });
    }
  }

  function validate() {
    const e: Record<string, string> = {};

    if (!form.name.trim()) {
      e.name = 'Nome obrigatório.';
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      e.email = 'E-mail inválido.';
    }

    if (form.password.length < 8) {
      e.password = 'Senha deve ter ao menos 8 caracteres.';
    }

    if (!form.confirmPassword) {
      e.confirmPassword = 'Confirme sua senha.';
    } else if (form.password !== form.confirmPassword) {
      e.confirmPassword = 'As senhas não coincidem.';
    }

    return e;
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();

    if (loading) return;

    setApiError('');

    const errs = validate();
    setErrors(errs);

    if (Object.keys(errs).length) return;

    try {
      setLoading(true);

      await authApi.cadastrar({
        nome: form.name.trim(),
        email: form.email.trim().toLowerCase(),
        senha: form.password,
      });

      setForm({
        name: '',
        email: '',
        password: '',
        confirmPassword: '',
      });

      setSuccess(true);
    } catch (erro) {
      setApiError(
        erro instanceof Error
          ? erro.message
          : 'Não foi possível criar a conta. Tente novamente.'
      );
    } finally {
      setLoading(false);
    }
  }

  function renderField(
    label: string,
    field: keyof typeof form,
    type = 'text',
    placeholder = '',
    autoComplete = ''
  ) {
    return (
      <div>
        <label className="form-label" htmlFor={field}>
          {label}{' '}
          <span style={{ color: '#DC2626' }}>*</span>
        </label>

        <input
          id={field}
          type={type}
          className={`form-input${errors[field] ? ' error' : ''}`}
          placeholder={placeholder}
          value={form[field]}
          onChange={e => set(field, e.target.value)}
          autoComplete={autoComplete}
          disabled={loading}
          required
          aria-invalid={Boolean(errors[field])}
          aria-describedby={errors[field] ? `${field}-error` : undefined}
        />

        {errors[field] && (
          <p
            id={`${field}-error`}
            style={{
              fontSize: 12,
              color: '#DC2626',
              marginTop: 4,
            }}
          >
            {errors[field]}
          </p>
        )}
      </div>
    );
  }

  if (success) {
    return (
      <div
        style={{
          minHeight: '100vh',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          background: '#F8FAFC',
          padding: 24,
        }}
      >
        <div
          className="card fade-in"
          style={{
            padding: 48,
            maxWidth: 440,
            width: '100%',
            textAlign: 'center',
          }}
        >
          <div
            style={{
              width: 72,
              height: 72,
              borderRadius: '50%',
              background: '#DCFCE7',
              color: '#15803D',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              margin: '0 auto 24px',
              fontSize: 32,
            }}
          >
            ✓
          </div>

          <h2
            style={{
              fontFamily: "'Plus Jakarta Sans', sans-serif",
              fontSize: 24,
              fontWeight: 800,
              color: '#1F2937',
              marginBottom: 12,
            }}
          >
            Conta criada!
          </h2>

          <p
            style={{
              fontSize: 14,
              color: '#64748B',
              marginBottom: 32,
              lineHeight: 1.6,
            }}
          >
            Sua conta foi criada com sucesso. Faça login
            para começar a explorar nossos veículos.
          </p>

          <button
            className="btn-primary"
            onClick={() => navigate('/login')}
            style={{
              width: '100%',
              justifyContent: 'center',
              padding: '13px',
            }}
          >
            Ir para o Login
          </button>
        </div>
      </div>
    );
  }

  return (
    <div
      style={{
        minHeight: '100vh',
        background: '#F8FAFC',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '40px 24px',
      }}
    >
      <div
        style={{ width: '100%', maxWidth: 520 }}
        className="fade-in"
      >
        {/* Cabeçalho */}
        <div style={{ textAlign: 'center', marginBottom: 36 }}>
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 10,
              marginBottom: 20,
            }}
          >
            <div
              style={{
                width: 36,
                height: 36,
                background: '#1E3A5F',
                borderRadius: 8,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <svg
                width="20"
                height="20"
                fill="none"
                viewBox="0 0 24 24"
              >
                <path
                  d="M5 17H3a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11a2 2 0 0 1 2 2v3"
                  stroke="#0EA5E9"
                  strokeWidth="2"
                  strokeLinecap="round"
                />
                <rect
                  x="9"
                  y="11"
                  width="14"
                  height="10"
                  rx="2"
                  stroke="#0EA5E9"
                  strokeWidth="2"
                />
                <circle cx="12" cy="21" r="1" fill="#0EA5E9" />
                <circle cx="20" cy="21" r="1" fill="#0EA5E9" />
              </svg>
            </div>

            <span
              style={{
                fontFamily: "'Plus Jakarta Sans', sans-serif",
                fontWeight: 800,
                fontSize: 22,
                color: '#1E3A5F',
              }}
            >
              RentCar
            </span>
          </div>

          <h1
            style={{
              fontFamily: "'Plus Jakarta Sans', sans-serif",
              fontSize: 26,
              fontWeight: 800,
              color: '#1F2937',
              marginBottom: 8,
            }}
          >
            Criar conta
          </h1>

          <p style={{ fontSize: 14, color: '#64748B' }}>
            Preencha seus dados para criar sua conta.
          </p>
        </div>

        {/* Formulário */}
        <div className="card" style={{ padding: 36 }}>
          <form onSubmit={handleSubmit} noValidate>

            {/* Dados pessoais */}
            <div style={{ marginBottom: 28 }}>
              <h3
                style={{
                  fontSize: 13,
                  fontWeight: 700,
                  color: '#0EA5E9',
                  textTransform: 'uppercase',
                  letterSpacing: '0.06em',
                  marginBottom: 20,
                }}
              >
                Dados pessoais
              </h3>

              <div
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 16,
                }}
              >
                {renderField(
                  'Nome completo',
                  'name',
                  'text',
                  'Seu nome completo',
                  'name'
                )}

                {renderField(
                  'E-mail',
                  'email',
                  'email',
                  'seu@email.com',
                  'email'
                )}
              </div>
            </div>

            {/* Senha */}
            <div
              style={{
                paddingTop: 24,
                borderTop: '1px solid #E2E8F0',
                marginBottom: 28,
              }}
            >
              <h3
                style={{
                  fontSize: 13,
                  fontWeight: 700,
                  color: '#0EA5E9',
                  textTransform: 'uppercase',
                  letterSpacing: '0.06em',
                  marginBottom: 20,
                }}
              >
                Senha de acesso
              </h3>

              <div
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 16,
                }}
              >
                {renderField(
                  'Senha',
                  'password',
                  'password',
                  'Mínimo 8 caracteres',
                  'new-password'
                )}

                {renderField(
                  'Confirmar senha',
                  'confirmPassword',
                  'password',
                  'Repita a senha',
                  'new-password'
                )}
              </div>
            </div>

            {/* Erro retornado pela API */}
            {apiError && (
              <div
                role="alert"
                style={{
                  background: '#FEF2F2',
                  border: '1px solid #FECACA',
                  color: '#B91C1C',
                  padding: 12,
                  borderRadius: 8,
                  fontSize: 13,
                  marginBottom: 20,
                }}
              >
                {apiError}
              </div>
            )}

            <div
              style={{
                display: 'flex',
                flexDirection: 'column',
                gap: 16,
              }}
            >
              <button
                type="submit"
                className="btn-primary"
                disabled={loading}
                style={{
                  width: '100%',
                  justifyContent: 'center',
                  padding: '13px',
                  fontSize: 15,
                }}
              >
                {loading ? 'Criando conta...' : 'Criar conta'}
              </button>

              <p
                style={{
                  textAlign: 'center',
                  fontSize: 13,
                  color: '#64748B',
                }}
              >
                Já possui conta?{' '}

                <Link
                  to="/login"
                  style={{
                    color: '#0EA5E9',
                    fontWeight: 600,
                    textDecoration: 'none',
                  }}
                >
                  Fazer login
                </Link>
              </p>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
