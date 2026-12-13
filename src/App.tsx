import React from 'react';
import { BrowserRouter,Routes,Route,Navigate } from 'react-router-dom';
import { useSupabase } from './contexts/SupabaseContext';
import { MainLayout } from './layouts/MainLayout';
import { AdminLayout } from './layouts/AdminLayout';
import Home from './pages/Home';
import { Login } from './pages/auth/Login';
import { Register } from './pages/auth/Register';
import ForgotPassword from './pages/auth/ForgotPassword';
import ResetPassword from './pages/auth/ResetPassword';
import AuthCallback from './pages/auth/AuthCallback';
import CreatePost from './pages/CreatePost';
import PostDetail from './pages/PostDetail';
import Profile from './pages/Profile';
import EditProfile from './pages/EditProfile';
import Dashboard from './pages/Dashboard';
import Feed from './pages/Feed';
import Search from './pages/Search';
import Category from './pages/Category';
import Categories from './pages/Categories';
import AdminDashboard from './pages/admin/AdminDashboard';
import AdminUsers from './pages/admin/AdminUsers';
import AdminPosts from './pages/admin/AdminPosts';
import AdminCategories from './pages/admin/AdminCategories';
import AdminReports from './pages/admin/AdminReports';
import AdminSettings from './pages/admin/AdminSettings';
import NotFound from './pages/NotFound';
import { ToastProvider } from './components/ui/Toaster';

function PrivateRoute({ children }: { children: React.ReactNode }) {
  const { user, loading } = useSupabase();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-pulse flex space-x-2">
          <div className="h-8 w-8 rounded-full bg-primary-500"></div>
          <div className="h-8 w-8 rounded-full bg-primary-500"></div>
          <div className="h-8 w-8 rounded-full bg-primary-500"></div>
        </div>
      </div>
    );
  }

  return user ? <>{children}</> : <Navigate to="/login" replace />;
}

function AdminRoute({ children }: { children: React.ReactNode }) {
  const { user, supabase } = useSupabase();
  const [isAdmin, setIsAdmin] = React.useState(false);
  const [loading, setLoading] = React.useState(true);

  React.useEffect(() => {
    const checkAdmin = async () => {
      if (!user) {
        setIsAdmin(false);
        setLoading(false);
        return;
      }

      try {
        // First, try the is_admin() SECURITY DEFINER function
        const { data, error } = await supabase.rpc('is_admin', { user_id: user.id });

        if (error) {
          console.warn('is_admin RPC error, falling back to profile check:', error);
          // Fallback: check user's profile for is_admin and admin_autorizado
          const { data: profile } = await supabase
            .from('profiles')
            .select('is_admin, admin_autorizado')
            .eq('id', user.id)
            .single();

          setIsAdmin(!!(profile?.is_admin && profile?.admin_autorizado));
        } else {
          setIsAdmin(!!data);
        }
      } catch (err) {
        console.error('Admin check failed:', err);
        // Final fallback: check user's profile
        try {
          const { data: profile } = await supabase
            .from('profiles')
            .select('is_admin, admin_autorizado')
            .eq('id', user.id)
            .single();
          setIsAdmin(!!(profile?.is_admin && profile?.admin_autorizado));
        } catch {
          setIsAdmin(false);
        }
      } finally {
        setLoading(false);
      }
    };
    checkAdmin();
  }, [user, supabase]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-pulse flex space-x-2">
          <div className="h-8 w-8 rounded-full bg-primary-500"></div>
          <div className="h-8 w-8 rounded-full bg-primary-500"></div>
          <div className="h-8 w-8 rounded-full bg-primary-500"></div>
        </div>
      </div>
    );
  }

  return isAdmin ? <>{children}</> : <Navigate to="/" replace />;
}

function App() {
  return (
    <BrowserRouter>
      <ToastProvider>
      <Routes>
        {/* Public routes under MainLayout */}
        <Route path="/" element={<MainLayout />}>
          <Route index element={<Home />} />
          <Route path="login" element={<Login />} />
          <Route path="register" element={<Register />} />
          <Route path="forgot-password" element={<ForgotPassword />} />
          <Route path="reset-password" element={<ResetPassword />} />
          <Route path="auth/callback" element={<AuthCallback />} />
          <Route path="feed" element={<Feed />} />
          <Route path="search" element={<Search />} />
          <Route path="categorias" element={<Categories />} />
          <Route path="categoria/:slug" element={<Category />} />
          <Route path="perfil" element={<Profile />} />
          <Route path="perfil/:username" element={<Profile />} />
          <Route path="divulgacao/:slug/:id" element={<PostDetail />} />

          <Route
            path="divulgar"
            element={
              <PrivateRoute>
                <CreatePost />
              </PrivateRoute>
            }
          />
          <Route
            path="dashboard"
            element={
              <PrivateRoute>
                <Dashboard />
              </PrivateRoute>
            }
          />
          <Route
            path="edit-profile"
            element={
              <PrivateRoute>
                <EditProfile />
              </PrivateRoute>
            }
          />
        </Route>

        {/* Admin routes - INDEPENDENT from MainLayout, using only AdminLayout */}
        <Route
          path="admin"
          element={
            <AdminRoute>
              <AdminLayout />
            </AdminRoute>
          }
        >
          <Route index element={<AdminDashboard />} />
          <Route path="users" element={<AdminUsers />} />
          <Route path="posts" element={<AdminPosts />} />
          <Route path="categories" element={<AdminCategories />} />
          <Route path="reports" element={<AdminReports />} />
          <Route path="settings" element={<AdminSettings />} />
        </Route>

        <Route path="*" element={<NotFound />} />
      </Routes>
      </ToastProvider>
    </BrowserRouter>
  );
}

export default App;