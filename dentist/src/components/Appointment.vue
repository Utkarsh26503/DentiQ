<template>
  <div
    class="flex flex-wrap p-4 gap-4 bg-white border border-gray-300 rounded-lg justify-between items-stretch"
  >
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
          <span class="text-xs md:text-sm">{{ appointment.start_time }}</span>
        </div>
        <!-- Reason -->
        <div class="flex items-center space-x-2 mt-1">
          <i class="pi pi-question w-5 h-5 text-gray-500"></i>
          <span class="text-xs md:text-sm">{{
            appointment.reason_for_visit || 'Reason Not Given'
          }}</span>
        </div>
        <!-- Patient Name -->
        <div v-if="!patient" class="text-xs md:text-sm">Loading patient...</div>
        <div v-else>
          <div class="flex items-center space-x-2 mt-2">
            <i class="pi pi-user w-5 h-5 text-gray-500"></i>
            <span class="text-xs md:text-sm">
              {{ patient.fullname || 'Loading..' }}
            </span>
          </div>
          <div class="flex items-center space-x-2 mt-2">
            <i class="pi pi-envelope w-5 h-5 text-gray-500"></i>
            <span class="text-xs md:text-sm">
              {{ patient.email || 'Loading..' }}
            </span>
          </div>
        </div>
      </div>
    </div>
    <!-- Cancel Button -->
    <div class="flex items-center w-full">
      <button
        class="bg-red-500 px-5 py-2 rounded-lg text-white w-full"
        @click="$emit('cancel', appointment._id)"
      >
        Cancel
      </button>
    </div>
  </div>
</template>

<script setup lang="ts">
const props = defineProps<{
  appointment: {
    _id: string;
    date: string;
    start_time: string;
    patientId: string;
    dentistId: string;
    reason_for_visit: string;
  };
  patient: { fullname: string; email: string } | undefined;
}>();
</script>
