import React, { useRef } from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  IconButton,
  Typography,
  Box,
} from '@mui/material';
import { Print as PrintIcon, Close as CloseIcon } from '@mui/icons-material';
import { useReactToPrint } from 'react-to-print';

const BillPrint = ({ open, onClose, bill }) => {
  const printRef = useRef();

  const handlePrint = useReactToPrint({
    content: () => printRef.current,
    documentTitle: `Bill-${bill?.billNumber || 'N/A'}`,
    pageStyle: `
      @page { size: 80mm auto; margin: 0; }
      body { margin: 0 !important; }
    `,
  });

  if (!bill) return null;

  const formatDate = (date) =>
    date ? new Date(date).toLocaleString('en-GB') : '';

  const currency = (amt) =>
    `PKR ${Number(amt || 0).toLocaleString(undefined, { minimumFractionDigits: 2 })}`;

  return (
    <Dialog open={open} onClose={onClose} maxWidth="xs" fullWidth>
      <DialogTitle
        sx={{
          bgcolor: 'primary.main',
          color: 'primary.contrastText',
          py: 1,
          px: 2,
          fontWeight: 'bold',
          textAlign: 'center',
        }}
      >
        Print Bill
        <IconButton
          onClick={onClose}
          sx={{ position: 'absolute', right: 8, top: 8 }}
          size="small"
        >
          <CloseIcon />
        </IconButton>
      </DialogTitle>
      <DialogContent>
        <Box
          ref={printRef}
          sx={{
            width: '80mm',
            maxWidth: '80mm',
            margin: '0 auto',
            padding: '8px',
            fontFamily: 'monospace',
            fontSize: '13px',
            background: '#fff',
            color: '#000',
          }}
        >
          <Box sx={{ textAlign: 'center', mb: 1 }}>
            <Typography sx={{ fontWeight: 'bold', fontSize: '16px', letterSpacing: 1 }}>
              IRFAN MEDICAL STORE
            </Typography>
            <Typography sx={{ fontSize: '11px', mt: 0.5 }}>
              Bill #: {bill.billNumber} <br />
              {formatDate(bill.createdAt)}
            </Typography>
            <Box sx={{ borderBottom: '2px solid #000', my: 1 }} />
          </Box>
          <Box sx={{ fontSize: '12px', mb: 1 }}>
            <div>Customer: {bill.customerName || 'Walk-in'}</div>
            {bill.patientName && <div>Patient: {bill.patientName}</div>}
            {bill.doctorName && <div>Doctor: {bill.doctorName}</div>}
            {bill.roomNumber && <div>Room: {bill.roomNumber}</div>}
          </Box>
          <Box sx={{ borderBottom: '1px dashed #999', mb: 1 }} />

          {/* Table for items with perfect alignment */}
          <Box sx={{ mb: 1 }}>
            <table
              style={{
                width: '100%',
                borderCollapse: 'collapse',
                tableLayout: 'fixed',
                fontFamily: 'monospace',
              }}
            >
              <thead>
                <tr>
                  <th style={{
                    padding: '2px 0',
                    width: '35%',
                    textAlign: 'left',
                    fontWeight: 'bold',
                    fontSize: '13px',
                  }}>Item</th>
                  <th style={{
                    padding: '2px 0',
                    width: '15%',
                    textAlign: 'right',
                    fontWeight: 'bold',
                    fontSize: '13px',
                  }}>Qty</th>
                  <th style={{
                    padding: '2px 0',
                    width: '25%',
                    textAlign: 'right',
                    fontWeight: 'bold',
                    fontSize: '13px',
                  }}>Rate</th>
                  <th style={{
                    padding: '2px 0',
                    width: '25%',
                    textAlign: 'right',
                    fontWeight: 'bold',
                    fontSize: '13px',
                  }}>Amount</th>
                </tr>
              </thead>
              <tbody>
                {bill.items.map((item, idx) => (
                  <tr key={idx} style={{
                    fontSize: '12px',
                    borderBottom: '1px dotted #eee',
                    height: '24px',
                  }}>
                    <td style={{
                      padding: '2px 0',
                      textAlign: 'left',
                      verticalAlign: 'middle',
                      overflow: 'hidden',
                      whiteSpace: 'nowrap',
                      textOverflow: 'ellipsis',
                    }}>
                      {item.medicineName || item.medicine?.name}
                    </td>
                    <td style={{
                      padding: '2px 0',
                      textAlign: 'right',
                      verticalAlign: 'middle',
                    }}>
                      {item.quantity}
                    </td>
                    <td style={{
                      padding: '2px 0',
                      textAlign: 'right',
                      verticalAlign: 'middle',
                    }}>
                      {Number(item.unitPrice).toFixed(2)}
                    </td>
                    <td style={{
                      padding: '2px 0',
                      textAlign: 'right',
                      verticalAlign: 'middle',
                      fontWeight: 'bold'
                    }}>
                      {currency(item.totalPrice)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </Box>
          <Box sx={{ borderTop: '2px solid #000', mt: 1, pt: 1, mb: 1 }} />

          <Box>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', fontWeight: 600 }}>
              <span>Subtotal:</span>
              <span>{currency(bill.subtotal)}</span>
            </Box>
            {bill.discount > 0 && (
              <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                <span>Discount:</span>
                <span>-{currency(bill.discount)}</span>
              </Box>
            )}
            {bill.tax > 0 && (
              <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                <span>Tax:</span>
                <span>{currency(bill.tax)}</span>
              </Box>
            )}
            <Box sx={{
              display: 'flex',
              justifyContent: 'space-between',
              fontWeight: 'bold',
              fontSize: '15px',
              mt: 1,
            }}>
              <span>Grand Total:</span>
              <span>{currency(bill.totalAmount)}</span>
            </Box>
            <Box sx={{ borderBottom: '1px dashed #999', my: 1 }} />
          </Box>
          <Box sx={{ textAlign: 'center', fontSize: '11px', mt: 1 }}>
            Powered by <b>Try Unity Solutions</b><br />
            infotryunity@gmail.com<br />
            03023476605
          </Box>
        </Box>
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose}>Close</Button>
        <Button
          onClick={handlePrint}
          variant="contained"
          color="primary"
          startIcon={<PrintIcon />}
        >
          Print
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default BillPrint;