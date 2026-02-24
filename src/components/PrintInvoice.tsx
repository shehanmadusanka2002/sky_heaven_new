import React from 'react';
import './Invoice.css'

interface PrintInvoiceProps {
  registration: {
    rgst_id: number;
    fname: string;
    lname: string;
    arival_time: string;
    depature_time: string;
    room_no: string;
    revenue: {
      service_charge: number;
      tax: number;
      total: number;
      balance_due: number;
      payment_status: string | null;
    };
  };
}

const PrintInvoice: React.FC<PrintInvoiceProps> = ({ registration }) => {
  return (
    <div className="invoice-container">
      <div className="invoice-header">
        <h1>Invoice Details</h1>
      </div>
      
      <div className="guest-info">
        <div className="info-row">
          <strong>Registration ID:</strong> {registration.rgst_id}
        </div>
        <div className="info-row">
          <strong>Name:</strong> {registration.fname} {registration.lname}
        </div>
        <div className="info-row">
          <strong>Arrival Date:</strong> {registration.arival_time}
        </div>
        <div className="info-row">
          <strong>Departure Date:</strong> {registration.depature_time}
        </div>
        <div className="info-row">
          <strong>Room No:</strong> {registration.room_no}
        </div>
      </div>
      
      <div className="bill-details">
        <h2>Bill Details:</h2>
        <div className="bill-row">
          <strong>Subtotal:</strong>
          <span>Rs. {(registration.revenue.total - registration.revenue.service_charge - registration.revenue.tax).toFixed(2)}</span>
        </div>
        <div className="bill-row">
          <strong>Service Charge:</strong>
          <span>Rs. {registration.revenue.service_charge.toFixed(2)}</span>
        </div>
        <div className="bill-row">
          <strong>Tax:</strong>
          <span>Rs. {registration.revenue.tax.toFixed(2)}</span>
        </div>
      </div>
      
      <div className="total-amount">
        <strong>Total Amount:</strong> Rs. {registration.revenue.total.toFixed(2)}
      </div>
      
      <div className="balance-due">
        <strong>Balance Due:</strong> Rs. {registration.revenue.balance_due.toFixed(2)}
      </div>
      
      <div className="payment-status">
        <strong>Payment Status:</strong> {registration.revenue.payment_status || 'N/A'}
      </div>
    </div>
  );
};

export default PrintInvoice;