import { Users, Image, Shield, Trash2, Search, MoreVertical, UserCheck, UserX, Eye } from 'lucide-react';
import { motion } from 'framer-motion';
import { useI18n } from '@/i18n/I18nContext';
import AppLayout from '@/components/AppLayout';

const mockUsers = [
  { id: 1, name: 'Sarah Doe', email: 'sarah@family.com', role: 'Admin', status: 'Active', photos: 45 },
  { id: 2, name: 'John Smith', email: 'john@family.com', role: 'User', status: 'Active', photos: 32 },
  { id: 3, name: 'Marie Claire', email: 'marie@family.com', role: 'User', status: 'Active', photos: 18 },
  { id: 4, name: 'David Brown', email: 'david@family.com', role: 'User', status: 'Pending', photos: 5 },
  { id: 5, name: 'Grace Uwimana', email: 'grace@family.com', role: 'User', status: 'Active', photos: 27 },
];

const AdminPage = () => {
  const { t } = useI18n();

  const stats = [
    { label: 'Total Users', value: '24', icon: Users, color: 'gradient-primary' },
    { label: 'Total Photos', value: '486', icon: Image, color: 'gradient-secondary' },
    { label: 'Active Today', value: '8', icon: Eye, color: 'gradient-accent' },
    { label: 'Pending Approval', value: '3', icon: Shield, color: 'bg-warning' },
  ];

  return (
    <AppLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-display font-bold text-foreground">{t('nav.admin')}</h1>
          <p className="text-muted-foreground mt-1">Manage users, content, and family groups</p>
        </div>

        {/* Admin Stats */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {stats.map((stat, i) => (
            <motion.div
              key={stat.label}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.1 }}
              className="bg-card p-5 rounded-2xl border border-border shadow-card"
            >
              <div className={`w-10 h-10 rounded-xl ${stat.color} flex items-center justify-center mb-3`}>
                <stat.icon className="w-5 h-5 text-primary-foreground" />
              </div>
              <p className="text-2xl font-display font-bold text-foreground">{stat.value}</p>
              <p className="text-xs text-muted-foreground mt-1">{stat.label}</p>
            </motion.div>
          ))}
        </div>

        {/* Users Table */}
        <div className="bg-card rounded-2xl border border-border shadow-card overflow-hidden">
          <div className="px-6 py-4 border-b border-border flex items-center justify-between">
            <h2 className="font-display font-bold text-foreground">User Management</h2>
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <input placeholder="Search users..." className="pl-10 pr-4 py-2 rounded-xl border border-border bg-background text-foreground placeholder:text-muted-foreground text-sm focus:ring-2 focus:ring-primary focus:border-transparent outline-none" />
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-border">
                  <th className="text-left px-6 py-3 text-xs font-semibold text-muted-foreground uppercase">User</th>
                  <th className="text-left px-6 py-3 text-xs font-semibold text-muted-foreground uppercase">Role</th>
                  <th className="text-left px-6 py-3 text-xs font-semibold text-muted-foreground uppercase">Status</th>
                  <th className="text-left px-6 py-3 text-xs font-semibold text-muted-foreground uppercase">Photos</th>
                  <th className="text-right px-6 py-3 text-xs font-semibold text-muted-foreground uppercase">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {mockUsers.map((user) => (
                  <tr key={user.id} className="hover:bg-muted/50 transition-colors">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-full gradient-primary flex items-center justify-center text-primary-foreground text-xs font-bold">
                          {user.name.split(' ').map(n => n[0]).join('')}
                        </div>
                        <div>
                          <p className="text-sm font-medium text-foreground">{user.name}</p>
                          <p className="text-xs text-muted-foreground">{user.email}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <span className={`px-2.5 py-1 rounded-full text-xs font-medium ${
                        user.role === 'Admin' ? 'gradient-primary text-primary-foreground' : 'bg-muted text-muted-foreground'
                      }`}>
                        {user.role}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <span className={`flex items-center gap-1.5 text-xs font-medium ${
                        user.status === 'Active' ? 'text-success' : 'text-warning'
                      }`}>
                        <span className={`w-1.5 h-1.5 rounded-full ${user.status === 'Active' ? 'bg-success' : 'bg-warning'}`} />
                        {user.status}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-sm text-foreground">{user.photos}</td>
                    <td className="px-6 py-4">
                      <div className="flex items-center justify-end gap-1">
                        <button className="p-2 rounded-lg hover:bg-muted transition-colors" title="Approve">
                          <UserCheck className="w-4 h-4 text-success" />
                        </button>
                        <button className="p-2 rounded-lg hover:bg-muted transition-colors" title="Remove">
                          <UserX className="w-4 h-4 text-destructive" />
                        </button>
                        <button className="p-2 rounded-lg hover:bg-muted transition-colors">
                          <MoreVertical className="w-4 h-4 text-muted-foreground" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </AppLayout>
  );
};

export default AdminPage;
