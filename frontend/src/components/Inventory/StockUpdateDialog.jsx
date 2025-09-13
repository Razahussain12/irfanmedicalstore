import React, { useState, useEffect } from 'react';
import { useDispatch } from 'react-redux';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  Button,
  Grid,
  Typography,
  Alert,
  Box,
} from '@mui/material';
import { updateStock } from '../../store/slices/medicineSlice';
import { showSnackbar } from '../../store/slices/notificationSlice';
import { fetchNotifications } from '../../store/slices/notificationSlice';

const StockUpdateDialog = ({ open, onClose, medicine }) => {
  const dispatch = useDispatch();

  const units = medicine?.packing?.hierarchy || [];
  const conversionFactors = medicine?.packing?.conversionFactors || {};

  const [stockData, setStockData] = useState(
    units.reduce((acc, unit) => {
      acc[unit] = medicine?.stock?.[unit] || 0;
      return acc;
    }, {})
  );

  useEffect(() => {
    if (medicine) {
      setStockData(
        units.reduce((acc, unit) => {
          acc[unit] = medicine?.stock?.[unit] || 0;
          return acc;
        }, {})
      );
    }
  }, [medicine, units]);

  useEffect(() => {
    if (!units.length) return;
    let updated = { ...stockData };
    for (let i = 0; i < units.length - 1; i++) {
      updated[units[i + 1]] = (updated[units[i]] || 0) * (conversionFactors[units[i]] || 1);
    }
    setStockData(updated);
    // eslint-disable-next-line
  }, [stockData[units[0]], stockData[units[1]], stockData[units[2]]]);

  const handleChange = (field, value) => {
    setStockData((prev) => ({
      ...prev,
      [field]: parseInt(value) || 0,
    }));
  };

  const handleSubmit = async () => {
    try {
      const cleanStockData = {};
      units.forEach((unit) => {
        cleanStockData[unit] = stockData[unit] || 0;
      });

      await dispatch(updateStock({ id: medicine._id, stock: cleanStockData })).unwrap();
      dispatch(
        showSnackbar({ message: 'Stock updated successfully', variant: 'success' })
      );
      dispatch(fetchNotifications());
      onClose();
    } catch (error) {
      dispatch(
        showSnackbar({
          message: error?.message || 'Failed to update stock',
          variant: 'error',
        })
      );
    }
  };

  if (!medicine) return null;

  const calculateTotalBaseStock = () => {
    if (!units.length) return 0;
    let total = 0;
    for (let i = 0; i < units.length; i++) {
      let multiplier = 1;
      for (let j = i; j < units.length - 1; j++) {
        multiplier *= conversionFactors[units[j]] || 1;
      }
      total += (stockData[units[i]] || 0) * multiplier;
    }
    return total;
  };

  return (
    <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth>
      <DialogTitle>Update Stock - {medicine.name}</DialogTitle>
      <DialogContent>
        <Box sx={{ mt: 2 }}>
          <Alert severity="info" sx={{ mb: 3 }}>
            Packing:&nbsp;
            {units.length > 1
              ? units
                  .map(
                    (unit, idx) =>
                      idx === units.length - 1
                        ? unit
                        : `1 ${unit} = ${conversionFactors[unit] || 1} ${units[idx + 1]}`
                  )
                  .join(' × ')
              : units[0]}
          </Alert>

          <Grid container spacing={2}>
            <Grid item xs={12}>
              <Typography variant="h6" gutterBottom>
                Current Stock
              </Typography>
              <Typography variant="body2" color="textSecondary">
                {units
                  .map((unit) => `${medicine.stock?.[unit] || 0} ${unit}`)
                  .join(', ')}
                <br />
                (Total: {medicine.totalBaseStock || 0} {medicine.packing?.baseUnit || 'units'})
              </Typography>
            </Grid>

            <Grid item xs={12}>
              <Typography variant="h6" gutterBottom sx={{ mt: 2 }}>
                Update Stock
              </Typography>
            </Grid>

            {units.map((unit) => (
              <Grid item xs={12} sm={6} key={unit}>
                <TextField
                  fullWidth
                  label={unit}
                  type="number"
                  value={stockData[unit] || 0}
                  onChange={(e) => handleChange(unit, e.target.value)}
                  inputProps={{ min: 0 }}
                />
              </Grid>
            ))}

            <Grid item xs={12}>
              <Alert severity="success" sx={{ mt: 2 }}>
                New Total: {calculateTotalBaseStock()} {medicine.packing?.baseUnit || 'units'}
              </Alert>
            </Grid>
          </Grid>
        </Box>
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose}>Cancel</Button>
        <Button onClick={handleSubmit} variant="contained">
          Update Stock
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default StockUpdateDialog;