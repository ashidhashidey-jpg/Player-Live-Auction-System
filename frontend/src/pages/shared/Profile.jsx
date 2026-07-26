import { useEffect, useState } from 'react';
import { User, Mail, Phone, Shield } from 'lucide-react';
import Card from '../../components/common/Card';
import Avatar from '../../components/common/Avatar';
import Badge from '../../components/common/Badge';
import useAuth from '../../hooks/useAuth';
import { roleLabel } from '../../utils/roleUtils';
import { formatDate } from '../../utils/formatters';
import { ROLES } from '../../config/constants';
import PlayerProfileForm from '../player/PlayerProfileForm';

const Profile = () => {
  const { user } = useAuth();

  return (
    <div className="space-y-6">
      <Card className="flex flex-col items-center gap-4 sm:flex-row sm:items-start">
        <Avatar name={user?.name} size="xl" />
        <div className="flex-1 text-center sm:text-left">
          <h2 className="font-display text-xl font-bold text-ink">{user?.name}</h2>
          <Badge className="badge-violet mt-2">{roleLabel(user?.role)}</Badge>
          <div className="mt-4 grid gap-2 text-sm text-ink-soft sm:grid-cols-2">
            <p className="flex items-center justify-center gap-2 sm:justify-start">
              <Mail className="h-4 w-4 text-ink-faint" /> {user?.email}
            </p>
            {user?.phone && (
              <p className="flex items-center justify-center gap-2 sm:justify-start">
                <Phone className="h-4 w-4 text-ink-faint" /> {user.phone}
              </p>
            )}
            <p className="flex items-center justify-center gap-2 sm:justify-start">
              <Shield className="h-4 w-4 text-ink-faint" /> Member since {formatDate(user?.createdAt)}
            </p>
          </div>
        </div>
      </Card>

      {user?.role === ROLES.PLAYER && <PlayerProfileForm />}
    </div>
  );
};

export default Profile;
