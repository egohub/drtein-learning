import { useState } from 'react';
import { useNavigate, useParams } from 'react-router';
import { PageHead, Tag } from '@drtein/ui';
import { useI18n } from '@drtein/i18n';
import { Failure } from '../components/actions.jsx';
import ListPage from '../components/ListPage.jsx';
import RecordForm from '../components/RecordForm.jsx';
import { notify } from '../components/Toast.jsx';
import { STATUS_TONES, useOptions } from '../components/labels.js';
import { PERMISSIONS, ROLES } from '../pages.js';
import { useAdmin } from '../services/adminStore.js';
import { saveStaff, setPermission } from '../services/staffService.js';
import NotFoundPage from './NotFoundPage.jsx';

function PermissionTable() {
  const { t } = useI18n();
  const permissions = useAdmin((s) => s.permissions);
  const [failure, setFailure] = useState(null);
  const save = async (...change) => {
    try {
      await setPermission(...change);
      setFailure(null);
      notify('saved');
    } catch (error) {
      setFailure(error.code ?? 'network');
    }
  };
  return (
    <section className="staff-permissions">
      <h2>{t('staff.permissions')}</h2>
      <p className="muted">{t('staff.permissionsNote')}</p>
      <Failure code={failure} />
      <div className="permission-cards">
        {ROLES.map((role) => (
          <fieldset key={role} className="box">
            <legend>{t(`roles.${role}`)}</legend>
            {PERMISSIONS.map((p) => (
              <label key={p} className="choice">
                <input type="checkbox" disabled={role === 'owner'} checked={role === 'owner' || permissions[role].includes(p)} onChange={(e) => save(role, p, e.target.checked)} />
                <span>{t(`permissions.${p}`)}</span>
              </label>
            ))}
          </fieldset>
        ))}
      </div>
    </section>
  );
}

export function StaffPage() {
  const { t } = useI18n();
  const staff = useAdmin((s) => s.staff);
  return (
    <>
      <ListPage
        page="staff" rows={staff} newTo="/staff/new" rowTo={(m) => `/staff/${m.id}`} searchText={(m) => `${m.name} ${m.email}`}
        columns={[
          { key: 'name', cell: (m) => m.name },
          { key: 'email', cell: (m) => m.email },
          { key: 'role', cell: (m) => t(`roles.${m.role}`) },
          { key: 'status', cell: (m) => { const status = m.active ? 'active' : 'off'; return <Tag tone={STATUS_TONES[status]}>{t(`status.${status}`)}</Tag>; } },
        ]}
      />
      <PermissionTable />
    </>
  );
}

export function StaffEditPage() {
  const { t } = useI18n();
  const { options } = useOptions();
  const { id } = useParams();
  const navigate = useNavigate();
  const adding = id === 'new';
  const member = useAdmin((s) => s.staff.find((m) => m.id === id));
  if (!adding && !member) return <NotFoundPage />;
  const save = async (values) => {
    await saveStaff({ ...values, active: values.active === 'yes' });
    notify('saved');
    navigate('/staff');
  };
  return (
    <>
      <PageHead title={adding ? t('add.staff') : member.name} lead={adding ? t('staff.inviteNote') : undefined} back={{ to: '/staff', label: t('nav.staff') }} />
      <RecordForm
        key={id} onSave={save} initial={adding ? { role: 'support', active: 'yes' } : { ...member, active: member.active ? 'yes' : 'no' }}
        fields={[
          { name: 'name' },
          { name: 'email', type: 'email', readOnly: !adding, rule: (v) => (/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v) ? null : 'emailFormat') },
          { name: 'role', type: 'select', options: options('roles', ROLES) },
          { name: 'active', type: 'select', options: options('onOff', ['yes', 'no']) },
        ]}
      />
    </>
  );
}
