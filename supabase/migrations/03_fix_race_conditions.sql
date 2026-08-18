-- 03_fix_race_conditions.sql

-- This RPC function atomically increments the current_uses counter
-- ensuring that concurrent requests cannot exceed max_uses due to race conditions.
CREATE OR REPLACE FUNCTION increment_promocode_uses(promo_id UUID)
RETURNS boolean AS $$
DECLARE
    affected_rows INTEGER;
BEGIN
    UPDATE public.promocodes 
    SET current_uses = current_uses + 1 
    WHERE id = promo_id AND current_uses < max_uses;
    
    GET DIAGNOSTICS affected_rows = ROW_COUNT;
    
    -- If 0 rows were affected, it means current_uses >= max_uses and the race condition was prevented
    IF affected_rows = 0 THEN
        RETURN FALSE;
    END IF;
    
    RETURN TRUE;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;
