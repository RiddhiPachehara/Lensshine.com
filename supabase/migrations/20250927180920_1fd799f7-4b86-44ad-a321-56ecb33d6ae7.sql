-- Ensure users with @lensshine emails have admin access
-- Create RLS policy to allow @lensshine users admin access
-- First, create a function to check if a user has a @lensshine email
CREATE OR REPLACE FUNCTION public.is_lensshine_admin()
RETURNS BOOLEAN AS $$
BEGIN
  RETURN (
    SELECT CASE 
      WHEN auth.email() IS NULL THEN FALSE
      WHEN auth.email() LIKE '%@lensshine' THEN TRUE
      ELSE FALSE
    END
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER STABLE SET search_path = public;

-- Update profiles table to automatically set is_admin for @lensshine users
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (id, full_name, is_admin)
  VALUES (
    NEW.id,
    COALESCE(NEW.raw_user_meta_data ->> 'full_name', ''),
    CASE WHEN NEW.email LIKE '%@lensshine' THEN TRUE ELSE FALSE END
  );
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;

-- Create trigger if it doesn't exist
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- Update existing profiles for @lensshine users
UPDATE public.profiles 
SET is_admin = TRUE 
WHERE id IN (
  SELECT auth.users.id 
  FROM auth.users 
  WHERE auth.users.email LIKE '%@lensshine'
);

-- Create RLS policy for admin access
CREATE POLICY "Admin users can manage profiles" ON public.profiles
FOR ALL USING (public.is_lensshine_admin());