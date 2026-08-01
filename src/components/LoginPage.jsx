import { motion } from "framer-motion";
import AuthShowcase from "../auth/components/AuthShowcase.jsx";
import LoginForm from "../auth/components/LoginForm.jsx";

function LoginPage() {
  return (
    <div className="grid min-h-screen lg:grid-cols-2">
      <AuthShowcase />

      <div className="relative flex items-center justify-center overflow-hidden bg-gray-50 px-6 py-16">
        <div className="pointer-events-none absolute inset-0 bg-grid opacity-40" />
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="glass-card relative w-full max-w-sm rounded-2xl p-8"
        >
          <h1 className="text-2xl font-bold text-gray-900">Welcome back</h1>
          <p className="mt-1.5 text-sm text-gray-500">Log in to manage your widgets.</p>

          <div className="mt-8">
            <LoginForm />
          </div>
        </motion.div>
      </div>
    </div>
  );
}

export default LoginPage;
