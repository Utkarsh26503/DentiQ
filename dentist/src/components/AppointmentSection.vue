<template>
  <div class="max-h-full w-full lg:w-1/3 flex-col justify-center pb-4">
    <h2 class="pt-4 text-dentiq-h2 text-center">My Appointments</h2>
    <div v-if="loading" class="h-full flex justify-center items-center">
      <svg
        class="animate-spin h-20 w-20 text-dentiq-background-primary"
        xmlns="http://www.w3.org/2000/svg"
        fill="none"
        viewBox="0 0 24 24"
      >
        <circle
          class="opacity-25"
          cx="12"
          cy="12"
          r="10"
          stroke="currentColor"
          stroke-width="4"
        ></circle>
        <path
          class="opacity-75"
          fill="currentColor"
          d="M4 12a8 8 0 018-8v8H4z"
        ></path>
      </svg>
    </div>
    <div v-else class="h-full space-y-4 p-6 w-fit overflow-y-scroll">
      <!-- Appointment Boxes -->
      <Appointment
        v-for="(appointment, index) in appointments"
        :key="appointment._id"
        :appointment="appointment"
        :patient="patients[appointment.patientId]"
        @cancel="$emit('cancel', appointment._id)"
      />
    </div>
    <CancelPopup
      :visible="cancelPopupVisible"
      @close="closeCancelPopup"
      @cancelAppointment="
        selectedAppointmentId !== null && cancel(selectedAppointmentId)
      "
    />
  </div>
</template>

<script setup lang="ts">
import { ref, defineProps, defineEmits, onMounted, onBeforeMount } from 'vue';
import CancelPopup from '@/components/CancelPopup.vue';
import Appointment from '@/components/Appointment.vue';
import { fetchPatients } from '@/api';

// Props
const props = defineProps<{
  appointments: {
    _id: string;
    date: string;
    start_time: string;
    patientId: string;
    dentistId: string;
    status: string;
    reason_for_visit: string;
  }[];
}>();

const loading = ref(false);
const cancelPopupVisible = ref(false);
const selectedAppointmentId = ref<string | null>(null);

// Store patient data in a dictionary keyed by patient ID
const patients = ref<Record<string, { fullname: string; email: string }>>({});

const emit = defineEmits(['cancel']);

// Cancel Appointment Logic
const cancel = (appointmentId: string) => {
  selectedAppointmentId.value = appointmentId;
  cancelPopupVisible.value = true;
};

const closeCancelPopup = () => {
  cancelPopupVisible.value = false;
};

// Fetch patient details
const fetchPatientsData = async () => {
  loading.value = true;
  try {
    const patientIds = Array.from(
      new Set(props.appointments.map((appointment) => appointment.patientId))
    );

    if (patientIds.length > 0) {
      const response = await fetchPatients(patientIds);
      patients.value = Object.fromEntries(
        response.data.users.map(
          (user: { _id: string; fullname: string; email: string }) => [
            user._id,
            { fullname: user.fullname, email: user.email },
          ]
        )
      );
    }
  } catch (error) {
    console.error('Error fetching patient data:', error);
  } finally {
    loading.value = false;
  }
};

onMounted(() => {
  fetchPatientsData();
});

onBeforeMount(() => {
  setTimeout(() => {
    fetchPatientsData();
  }, 3000);
});
</script>
