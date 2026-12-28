import { describe, expect, it } from 'vitest';
import { mount } from '@vue/test-utils';
import ApplicationStatusBadge from '@/components/common/ApplicationStatusBadge.vue';
import StatusDistributionChart from '@/components/dashboard/StatusDistributionChart.vue';
import ConfirmModal from '@/components/admin/ConfirmModal.vue';

describe('Composants Vue.js 3 FindJob', () => {
  it('affiche le bon libellé français et la classe couleur selon le statut de candidature', () => {
    const accepted = mount(ApplicationStatusBadge, { props: { status: 'ACCEPTED' } });
    expect(accepted.text()).toBe('Accepté');
    expect(accepted.classes()).toContain('text-status-accepted');

    const pending = mount(ApplicationStatusBadge, { props: { status: 'PENDING' } });
    expect(pending.text()).toBe('En attente');
    expect(pending.classes()).toContain('text-status-pending');

    const rejected = mount(ApplicationStatusBadge, { props: { status: 'REJECTED' } });
    expect(rejected.text()).toBe('Refusé');
    expect(rejected.classes()).toContain('text-status-rejected');
  });

  it('calcule le total et les pourcentages dans StatusDistributionChart', () => {
    const wrapper = mount(StatusDistributionChart, {
      props: {
        title: 'Répartition des offres',
        items: [
          { label: 'Publiées', value: 3, colorClass: 'bg-status-accepted' },
          { label: 'En attente', value: 1, colorClass: 'bg-status-pending' },
        ],
      },
    });

    expect(wrapper.text()).toContain('Total : 4');
    expect(wrapper.text()).toContain('3 (75%)');
    expect(wrapper.text()).toContain('1 (25%)');
  });

  it('exige un motif avant de confirmer dans ConfirmModal lorsque requireNote est activé', async () => {
    const wrapper = mount(ConfirmModal, {
      props: {
        open: true,
        title: 'Refuser cette offre ?',
        description: 'Indiquez la raison du refus.',
        requireNote: true,
        confirmLabel: 'Refuser',
      },
    });

    const buttons = wrapper.findAll('button');
    const confirmBtn = buttons[buttons.length - 1]!;
    expect(confirmBtn.attributes('disabled')).toBeDefined();

    await wrapper.find('textarea').setValue('Annonce incomplète sur les missions.');
    expect(confirmBtn.attributes('disabled')).toBeUndefined();

    await confirmBtn.trigger('click');
    expect(wrapper.emitted('confirm')?.[0]).toEqual(['Annonce incomplète sur les missions.']);
  });
});
