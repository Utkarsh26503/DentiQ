<template>
  <div class="max-h-full w-full lg:w-1/3 flex-col justify-center pb-4">
    <h2 class="pt-4 text-dentiq-h2 text-center">My Appointments</h2>
    <div v-if="loading" class="h-full flex justify-center items-center">
      <p>Loading appointments...</p>
    </div>
    <div v-else class="h-full space-y-4 p-6 w-fit overflow-y-scroll">
      <!-- Appointment Boxes -->
      <div
        v-for="(appointment, index) in appointmentsWithPatientDetails"
        :key="appointment._id"
        class="flex flex-wrap p-4 gap-4 bg-white border border-gray-300 rounded-lg justify-between items-stretch"
      >
        <!-- Appointment Details -->
        <div class="flex">
          <div class="flex space-x-4 border-r border-gray-300 p-4">
            <!-- Date Section -->
            <div class="flex flex-col items-center">
              <span class="text-dentiq-h4">{{
                appointment.date.split('-')[0]
              }}</span>
              <div class="flex gap-1">
                <span class="text-dentiq-h3">
                  {{
                    new Date(appointment.date).toLocaleString('default', {
                      month: 'short',
                    })
                  }}
                </span>
                <span class="text-dentiq-h3">{{
                  appointment.date.split('-')[2]
                }}</span>
              </div>
            </div>
          </div>
          <!-- Info Section -->
          <div class="flex-col justify-center ml-4 flex-grow space-y-2">
            <!-- Time -->
            <div class="flex items-center space-x-2 mt-3">
              <i class="pi pi-clock w-5 h-5 text-gray-500"></i>
              <span class="text-xs md:text-sm">{{
                appointment.start_time
              }}</span>
            </div>
            <!-- Location -->
            <div class="flex items-center space-x-2 mt-1">
              <i class="pi pi-question w-5 h-5 text-gray-500"></i>
              <span class="text-xs md:text-sm">{{
                appointment.reason_for_visit || 'Reason Not Given'
              }}</span>
            </div>
            <!-- Patient Name -->
            <div class="flex items-center space-x-2 mt-2">
              <i class="pi pi-user w-5 h-5 text-gray-500"></i>
              <span class="text-xs md:text-sm">
                {{ appointment.patient.fullname || 'Loading...' }}
              </span>
            </div>
            <!-- Patient Email -->
            <div class="flex items-center space-x-2 mt-2">
              <i class="pi pi-envelope w-5 h-5 text-gray-500"></i>
              <span class="text-xs md:text-sm">
                {{ appointment.patient.email || 'Loading...' }}
              </span>
            </div>
          </div>
        </div>
        <!-- Cancel Button -->
        <div class="flex items-center w-full">
          <button
            class="bg-red-500 px-5 py-2 rounded-lg text-white w-full"
            @click="showCancelPopup(appointment._id)"
          >
            Cancel
          </button>
        </div>
      </div>
    </div>
    <!-- Cancel Popup -->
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
import { ref, defineProps, onMounted, watch, onBeforeMount } from 'vue';
import CancelPopup from '@/components/CancelPopup.vue';
import { fetchPatient } from '@/api';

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

const loading = ref(true);
const appointmentsWithPatientDetails = ref([]);

// Emit
const emit = defineEmits(['cancel', 'loading-complete']);

// Reactive State
const cancelPopupVisible = ref(false);
const selectedAppointmentId = ref<string | null>(null);

// Cancel Appointment Logic
const cancel = (appointmentId: string) => {
  emit('cancel', appointmentId);
  closeCancelPopup();
};

// Popup Controls
const showCancelPopup = (appointmentId: string) => {
  selectedAppointmentId.value = appointmentId;
  cancelPopupVisible.value = true;
};

const closeCancelPopup = () => {
  cancelPopupVisible.value = false;
};

// Fetch patient details and aggregate appointments
const fetchBookings = async () => {
  try {
    const patientPromises = props.appointments.map(async (appointment) => {
      try {
        const response = await fetchPatient(appointment.patientId);
        const patientDetails = response?.data?.user || {};
        return {
          ...appointment,
          patient: {
            fullname: patientDetails.fullname || 'Loading...',
            email: patientDetails.email || 'Loading...',
          },
        };
      } catch (error) {
        console.error(
          `Failed to fetch patient data for ID ${appointment.patientId}:`,
          error
        );
        return {
          ...appointment,
          patient: { fullname: 'Unknown', email: 'N/A' },
        };
      }
    });

    appointmentsWithPatientDetails.value = await Promise.all(patientPromises);
    emit('loading-complete', false); // Notify parent that loading is complete
  } catch (error) {
    console.error('Error fetching patient details:', error);
  } finally {
    loading.value = false;
  }
};

onMounted(() => {
  setInterval(() => {
    fetchBookings();
  }, 1000);
});

onBeforeMount(async () => {
  await fetchBookings();
});
</script>
