import { useState } from 'react';
import { Plus } from 'lucide-react';
import type { TeamMember } from '../../types';
import { isValidWorkEmail } from '../../utils/security';
import { ResilientImage } from '../ResilientImage';

interface TeamSectionProps {
  team: TeamMember[];
  onChangeMemberRole: (memberId: string, role: TeamMember['role']) => void;
  onInviteMember: (payload: {
    name: string;
    email: string;
    role: TeamMember['role'];
    entityScope: string;
  }) => void;
}

export function TeamSection({
  team,
  onChangeMemberRole,
  onInviteMember,
}: TeamSectionProps) {
  const [showInviteForm, setShowInviteForm] = useState(false);
  const [inviteName, setInviteName] = useState('');
  const [inviteEmail, setInviteEmail] = useState('');
  const [inviteRole, setInviteRole] = useState<TeamMember['role']>('Approver');
  const [inviteScope, setInviteScope] = useState('North America & UK');
  const [inviteError, setInviteError] = useState<string | null>(null);

  const handleInviteSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inviteName.trim()) {
      setInviteError('Enter the team member full name.');
      return;
    }
    if (!isValidWorkEmail(inviteEmail)) {
      setInviteError('Enter a valid corporate email address.');
      return;
    }
    setInviteError(null);
    onInviteMember({
      name: inviteName.trim(),
      email: inviteEmail.trim(),
      role: inviteRole,
      entityScope: inviteScope,
    });
    setInviteName('');
    setInviteEmail('');
    setShowInviteForm(false);
  };

  return (
    <section aria-label="Team permissions and signatory roles" className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-lg font-semibold text-slate-950 dark:text-white">
            Team Permissions &amp; Signatory Roles
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Manage entity-scoped permissions and hardware two-factor enforcement across finance staff.
          </p>
        </div>
        <button
          type="button"
          aria-expanded={showInviteForm}
          onClick={() => setShowInviteForm((prev) => !prev)}
          className="inline-flex items-center gap-2 px-4 py-2 min-h-[40px] text-xs font-medium text-white bg-blue-700 hover:bg-blue-800 dark:bg-blue-600 dark:hover:bg-blue-500 rounded-lg self-start whitespace-nowrap cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-700"
        >
          <Plus className="w-3.5 h-3.5" aria-hidden="true" />
          <span>{showInviteForm ? 'Cancel Invite' : 'Invite Team Member'}</span>
        </button>
      </div>

      {showInviteForm && (
        <form
          onSubmit={handleInviteSubmit}
          noValidate
          className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 sm:p-6 space-y-4"
        >
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div>
              <label htmlFor="invite-name" className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                Full Name
              </label>
              <input
                id="invite-name"
                type="text"
                maxLength={80}
                value={inviteName}
                onChange={(e) => setInviteName(e.target.value)}
                aria-invalid={Boolean(inviteError && !inviteName.trim())}
                aria-describedby={inviteError ? 'invite-form-error' : undefined}
                placeholder="Clara Hendriks"
                className="w-full px-3 py-2 text-sm bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-lg text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-700"
              />
            </div>
            <div>
              <label htmlFor="invite-email" className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                Corporate Email
              </label>
              <input
                id="invite-email"
                type="email"
                maxLength={254}
                value={inviteEmail}
                onChange={(e) => setInviteEmail(e.target.value)}
                aria-invalid={Boolean(inviteError && !isValidWorkEmail(inviteEmail))}
                aria-describedby={inviteError ? 'invite-form-error' : undefined}
                placeholder="clara@meridianledger.io"
                className="w-full px-3 py-2 text-sm bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-lg text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-700"
              />
            </div>
            <div>
              <label htmlFor="invite-role" className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                Role
              </label>
              <select
                id="invite-role"
                value={inviteRole}
                onChange={(e) => setInviteRole(e.target.value as TeamMember['role'])}
                className="w-full px-3 py-2 text-sm bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-lg text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-700"
              >
                <option value="Treasury Admin">Treasury Admin</option>
                <option value="Controller">Controller</option>
                <option value="Approver">Approver</option>
                <option value="Analyst">Analyst</option>
              </select>
            </div>
            <div>
              <label htmlFor="invite-scope" className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                Entity Scope
              </label>
              <select
                id="invite-scope"
                value={inviteScope}
                onChange={(e) => setInviteScope(e.target.value)}
                className="w-full px-3 py-2 text-sm bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-lg text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-700"
              >
                <option value="All 4 Global Entities">All 4 Global Entities</option>
                <option value="North America & UK">North America &amp; UK</option>
                <option value="Meridian Europe GmbH">Meridian Europe GmbH</option>
              </select>
            </div>
          </div>
          {inviteError && (
            <p id="invite-form-error" role="alert" className="text-xs font-medium text-red-600 dark:text-red-400">
              {inviteError}
            </p>
          )}
          <div className="flex justify-end">
            <button
              type="submit"
              className="px-4 py-2 text-xs font-semibold text-white bg-blue-700 hover:bg-blue-800 rounded-lg cursor-pointer"
            >
              Send Provisioning Invite
            </button>
          </div>
        </form>
      )}

      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-800 text-xs text-slate-500 dark:text-slate-400 bg-slate-50/70 dark:bg-slate-900/70">
                <th scope="col" className="py-2.5 px-5 font-medium">Member</th>
                <th scope="col" className="py-2.5 px-4 font-medium">Entity Scope</th>
                <th scope="col" className="py-2.5 px-4 font-medium">2FA Hardware Key</th>
                <th scope="col" className="py-2.5 px-4 font-medium">Last Activity</th>
                <th scope="col" className="py-2.5 px-5 font-medium text-right">Permission Role</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80 text-sm">
              {team.map((member) => (
                <tr key={member.id} className="h-14">
                  <td className="py-2.5 px-5 whitespace-nowrap">
                    <div className="flex items-center gap-3">
                      <ResilientImage
                        src={member.avatarUrl}
                        alt={`${member.name} portrait`}
                        className="w-8 h-8 rounded-full object-cover shrink-0"
                      />
                      <div>
                        <div className="font-medium text-slate-900 dark:text-slate-100">
                          {member.name}
                        </div>
                        <div className="text-xs text-slate-500 dark:text-slate-400">
                          {member.email}
                        </div>
                      </div>
                    </div>
                  </td>
                  <td className="py-2.5 px-4 text-slate-600 dark:text-slate-300 whitespace-nowrap">
                    {member.entityScope}
                  </td>
                  <td className="py-2.5 px-4 text-xs text-emerald-700 dark:text-emerald-400 whitespace-nowrap">
                    {member.twoFactor ? 'Enforced' : 'Pending setup'}
                  </td>
                  <td className="py-2.5 px-4 text-xs text-slate-500 dark:text-slate-400 whitespace-nowrap">
                    {member.lastActive}
                  </td>
                  <td className="py-2.5 px-5 text-right whitespace-nowrap">
                    <select
                      aria-label={`Change role for ${member.name}`}
                      value={member.role}
                      onChange={(e) =>
                        onChangeMemberRole(member.id, e.target.value as TeamMember['role'])
                      }
                      className="px-2.5 py-1.5 text-xs font-medium bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 rounded-md text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-700"
                    >
                      <option value="Treasury Admin">Treasury Admin</option>
                      <option value="Controller">Controller</option>
                      <option value="Approver">Approver</option>
                      <option value="Analyst">Analyst</option>
                    </select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
}
