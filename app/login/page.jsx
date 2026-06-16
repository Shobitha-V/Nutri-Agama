import LoginForm from './loginForm';
import './loginForm.css';

export const metadata = {
  title: 'Login · Nuti-Agma',
  description: 'Sign in or create your Nuti-Agma account.',
};

export default function LoginPage() {
  return (
    <main className="lg-page">
      <LoginForm />
    </main>
  );
}