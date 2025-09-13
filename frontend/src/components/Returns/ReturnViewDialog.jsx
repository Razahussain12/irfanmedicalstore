import React from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  Typography,
  Grid,
  Box,
  Chip,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Divider,
} from '@mui/material';
import {
  Receipt,
  Person,
  Phone,
  CalendarToday,
  Assignment,
} from '@mui/icons-material';

const ReturnViewDialog = ({ open, onClose, returnData }) => {
  if (!returnData) return null;

  const getStatusColor = (status) => {
    switch (status) {
      case 'completed':
        return 'success';
      case 'pending':
        return 'warning';
      case 'rejected':
        return 'error';
      default:
        return 'default';
    }
  };

  return (
    <Dialog open={open} onClose={onClose} maxWidth="md" fullWidth>
      <DialogTitle>
        <Box display="flex" alignItems="center" gap={1}>
          <Receipt color="primary" />
          <Typography variant="h6">Return Details - {returnData.id}</Typography>
        </Box>
      </DialogTitle>

      <DialogContent>
        <Grid container spacing={3}>
          <Grid item xs={12}>
            <Typography variant="h6" gutterBottom color="primary">
              Return Information
            </Typography>
            <Divider sx={{ mb: 2 }} />
          </Grid>

          <Grid item xs={12} sm={6}>
            <Box display="flex" alignItems="center" gap={1} mb={1}>
              <Receipt fontSize="small" color="action" />
              <Typography variant="body2" color="text.secondary">
                Return ID:
              </Typography>
            </Box>
            <Typography variant="body1" fontWeight="medium">
              {returnData.id}
            </Typography>
          </Grid>

          <Grid item xs={12} sm={6}>
            <Box display="flex" alignItems="center" gap={1} mb={1}>
              <Receipt fontSize="small" color="action" />
              <Typography variant="body2" color="text.secondary">
                Original Bill ID:
              </Typography>
            </Box>
            <Typography variant="body1" fontWeight="medium">
              {returnData.billId}
            </Typography>
          </Grid>

          <Grid item xs={12} sm={6}>
            <Box display="flex" alignItems="center" gap={1} mb={1}>
              <CalendarToday fontSize="small" color="action" />
              <Typography variant="body2" color="text.secondary">
                Return Date:
              </Typography>
            </Box>
            <Typography variant="body1" fontWeight="medium">
              {new Date(returnData.returnDate).toLocaleDateString()}
            </Typography>
          </Grid>

          <Grid item xs={12} sm={6}>
            <Box display="flex" alignItems="center" gap={1} mb={1}>
              <Assignment fontSize="small" color="action" />
              <Typography variant="body2" color="text.secondary">
                Status:
              </Typography>
            </Box>
            <Chip
              label={returnData.status}
              color={getStatusColor(returnData.status)}
              size="small"
            />
          </Grid>

          <Grid item xs={12}>
            <Typography variant="h6" gutterBottom color="primary" sx={{ mt: 2 }}>
              Customer Information
            </Typography>
            <Divider sx={{ mb: 2 }} />
          </Grid>

          <Grid item xs={12} sm={6}>
            <Box display="flex" alignItems="center" gap={1} mb={1}>
              <Person fontSize="small" color="action" />
              <Typography variant="body2" color="text.secondary">
                Customer Name:
              </Typography>
            </Box>
            <Typography variant="body1" fontWeight="medium">
              {returnData.customerName}
            </Typography>
          </Grid>

          <Grid item xs={12} sm={6}>
            <Box display="flex" alignItems="center" gap={1} mb={1}>
              <Phone fontSize="small" color="action" />
              <Typography variant="body2" color="text.secondary">
                Phone:
              </Typography>
            </Box>
            <Typography variant="body1" fontWeight="medium">
              {returnData.customerPhone || 'N/A'}
            </Typography>
          </Grid>

          <Grid item xs={12}>
            <Typography variant="h6" gutterBottom color="primary" sx={{ mt: 2 }}>
              Return Details
            </Typography>
            <Divider sx={{ mb: 2 }} />
          </Grid>

          <Grid item xs={12}>
            <Typography variant="body2" color="text.secondary" gutterBottom>
              Reason for Return:
            </Typography>
            <Typography variant="body1" fontWeight="medium">
              {returnData.reason}
            </Typography>
          </Grid>

          {returnData.notes && (
            <Grid item xs={12}>
              <Typography variant="body2" color="text.secondary" gutterBottom>
                Additional Notes:
              </Typography>
              <Typography variant="body1">{returnData.notes}</Typography>
            </Grid>
          )}

          <Grid item xs={12}>
            <Typography variant="h6" gutterBottom color="primary" sx={{ mt: 2 }}>
              Returned Items
            </Typography>
            <Divider sx={{ mb: 2 }} />

            <TableContainer component={Paper} variant="outlined">
              <Table size="small">
                <TableHead>
                  <TableRow>
                    <TableCell>Medicine</TableCell>
                    <TableCell align="right">Quantity</TableCell>
                    <TableCell align="right">Unit Price</TableCell>
                    <TableCell align="right">Total</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {returnData.items?.map((item, index) => (
                    <TableRow key={index}>
                      <TableCell>
                        <Typography variant="body2" fontWeight="medium">
                          {item.medicineName}
                        </Typography>
                      </TableCell>
                      <TableCell align="right">{item.quantity}</TableCell>
                      <TableCell align="right">PKR {item.unitPrice}</TableCell>
                      <TableCell align="right">
                        <Typography fontWeight="medium">
                          PKR {item.total.toLocaleString()}
                        </Typography>
                      </TableCell>
                    </TableRow>
                  ))}
                  <TableRow>
                    <TableCell colSpan={3}>
                      <Typography variant="h6" align="right">
                        Total Return Amount:
                      </Typography>
                    </TableCell>
                    <TableCell align="right">
                      <Typography variant="h6" color="primary">
                        PKR {returnData.totalAmount.toLocaleString()}
                      </Typography>
                    </TableCell>
                  </TableRow>
                </TableBody>
              </Table>
            </TableContainer>
          </Grid>
        </Grid>
      </DialogContent>

      <DialogActions sx={{ p: 3 }}>
        <Button onClick={onClose} variant="contained">
          Close
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default ReturnViewDialog;