import { useState } from 'react';
import { Mail, Lock, User, ArrowLeft } from 'lucide-react';
import { toast } from 'sonner@2.0.3';

interface ClientLoginProps {
  onLogin: (email: string, name: string) => void;
  onSwitchToRegister: () => void;
  onBack: () => void;
}

export function ClientLogin({ onLogin, onSwitchToRegister, onBack }: ClientLoginProps) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errors, setErrors] = useState<{ email?: string; password?: string }>({});
  const [isLoading, setIsLoading] = useState(false);

  const validateForm = () => {
    const newErrors: { email?: string; password?: string } = {};

    if (!email.trim()) {
      newErrors.email = 'Email é obrigatório';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      newErrors.email = 'Email inválido';
    }

    if (!password.trim()) {
      newErrors.password = 'Password é obrigatória';
    } else if (password.length < 6) {
      newErrors.password = 'Password deve ter pelo menos 6 caracteres';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (validateForm()) {
      // Mock login - in production this would call an API
      setIsLoading(true);
      try {
        // Make API call
        const apiUrl = `http://193.136.11.144:5614/webhook/login?email=${encodeURIComponent(email)}&pass=${encodeURIComponent(password)}`;
        const response = await fetch(apiUrl);
        
        if (!response.ok) {
          throw new Error(`HTTP error! status: ${response.status}`);
        }
        
        const data = await response.json();
        
        // Login successful
        // Assuming n8n returns something like { "status": true } or [ { "status": true } ]
        const loginSuccess = data.valida;

        if (loginSuccess == true) {
          console.log(`Login realizado com sucesso! ${data.valida} e ${data.email}`);
          toast.success('Login realizado com sucesso!');
          // Only call onLogin if the credentials are actually valid
          onLogin(email, data.email || 'Cliente'); 
        } else {
          // This stops the user!
          setErrors({ password: 'Email ou password incorretos.' });
          console.log(`Credenciais inválidas ${data.valida}`);
          toast.error('Credenciais inválidas');
        }
      } catch (error) {
        const errorMessage = error instanceof Error ? error.message : 'Erro desconhecido';
        setErrors({ password: 'Credenciais inválidas ou erro na conexão' });
        toast.error('Erro ao fazer login', {
          description: errorMessage
        });
      } finally {
        setIsLoading(false);
      }
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 to-blue-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full overflow-hidden">
        {/* Header */}
        <div className="bg-gradient-to-r from-purple-600 to-blue-600 p-8 text-white text-center relative">
          <button
            onClick={onBack}
            className="absolute left-4 top-4 flex items-center gap-2 px-3 py-2 bg-white/20 text-white rounded-lg hover:bg-white/30 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            Voltar
          </button>
          <div className="inline-flex items-center justify-center w-16 h-16 bg-white rounded-full mb-4">
            <User className="w-8 h-8 text-purple-600" />
          </div>
          <h1>Bem-vindo!</h1>
          <p className="mt-2 text-purple-100">Faça login para continuar</p>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-8">
          <div className="mb-6">
            <label className="block text-gray-700 mb-2">
              <div className="flex items-center gap-2">
                <Mail className="w-4 h-4" />
                <span>Email</span>
              </div>
            </label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="seu.email@exemplo.com"
              className={`w-full px-4 py-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-600 ${
                errors.email ? 'border-red-500' : 'border-gray-300'
              }`}
            />
            {errors.email && (
              <p className="text-red-500 text-sm mt-1">{errors.email}</p>
            )}
          </div>

          <div className="mb-6">
            <label className="block text-gray-700 mb-2">
              <div className="flex items-center gap-2">
                <Lock className="w-4 h-4" />
                <span>Password</span>
              </div>
            </label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className={`w-full px-4 py-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-600 ${
                errors.password ? 'border-red-500' : 'border-gray-300'
              }`}
            />
            {errors.password && (
              <p className="text-red-500 text-sm mt-1">{errors.password}</p>
            )}
          </div>

          <button
            type="submit"
            className="w-full py-3 bg-gradient-to-r from-purple-600 to-blue-600 text-white rounded-lg hover:from-purple-700 hover:to-blue-700 transition-all shadow-lg"
          >
            Entrar
          </button>

          <div className="mt-6 text-center">
            <p className="text-gray-600 text-sm">
              Não tem conta?{' '}
              <button
                type="button"
                onClick={onSwitchToRegister}
                className="text-purple-600 hover:text-purple-700"
              >
                Criar conta
              </button>
            </p>
          </div>

          <div className="mt-4 text-center">
            <a href="#" className="text-purple-600 hover:text-purple-700 text-sm">
              Esqueceu a password?
            </a>
          </div>
        </form>
      </div>
    </div>
  );
}