ENERGYWISE EMS FRONTEND

RUN:
1. Extract this ZIP.
2. Open the folder in VS Code.
3. Open index.html in your browser, or use the Live Server extension.
4. Internet connection is required for Chart.js and Google Fonts CDN.

FEATURES:
- Dashboard: daily/weekly usage, estimated bill and device count.
- Device management: add and remove devices.
- Energy monitoring: enter a device reading and date.
- Analytics: daily usage line chart and device-wise doughnut chart.
- Energy-saving tips.
- Browser localStorage saves demo entries on the same browser.

IMPORTANT:
This is a frontend-only prototype. It does not use FastAPI or MySQL yet, and it does not read live IoT sensor data. The estimated bill uses a sample rate of ₹8 per kWh. Connect the forms and data functions to your FastAPI endpoints when the backend is ready.
