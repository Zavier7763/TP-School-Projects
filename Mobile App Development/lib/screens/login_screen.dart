import 'package:flutter/material.dart';
import 'package:part_2/screens/home_screen.dart';
import 'package:part_2/screens/forgot_password_screen.dart';
import 'package:part_2/screens/phone_number_screen.dart';
import 'package:part_2/screens/create_account_screen.dart';

class LoginScreen extends StatefulWidget {
  const LoginScreen({super.key});

  static const routeName = '/login';

  @override
  State<LoginScreen> createState() => LoginScreenState();
}

class LoginScreenState extends State<LoginScreen> {
  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: Color(0xFFF7F8FA),
      body: Container(
        padding: const EdgeInsets.all(18.0),
        child: SingleChildScrollView(
          child: Column(
          children: [
            //"Watetrackie" text
            Container(
              alignment: Alignment.center,
              padding: const EdgeInsets.only(top: 80.0, bottom: 60.0),
              width: double.infinity,
              child: Text(
                "Watetrackie",
                style: TextStyle(
                  fontSize: 48.0,
                  fontWeight: FontWeight.bold,
                  color: Color(0xFF06AFBE),
                ),
              ),
            ),
            //container for email input
            Container(
              padding: EdgeInsets.symmetric(horizontal: 16, vertical: 1),
              width: 309,
              decoration: BoxDecoration(
                color: Color(0xFFFFFFFF),
                borderRadius: BorderRadius.circular(20.0),
                border: Border.all(color: Color(0xFF36DAD9), width: 3.0),
              ),
              //textField for email input
              child: TextField(
                cursorColor: Color(0xFF36DAD9),
                decoration: InputDecoration(
                  hintText: "Email",
                  hintStyle: TextStyle(
                    fontSize: 24.0,
                    fontWeight: FontWeight.w400,
                    color: Color(0xFF949494),
                  ),
                  border: InputBorder.none,
                ),
                style: TextStyle(
                  fontSize: 24.0,
                  fontWeight: FontWeight.w400,
                  color: Color(0xFF606060),
                ),
              ),
            ),
            SizedBox(height: 24),
            //container for password input
            Container(
              padding: EdgeInsets.symmetric(horizontal: 16, vertical: 1),
              width: 309,
              decoration: BoxDecoration(
                color: Color(0xFFFFFFFF),
                borderRadius: BorderRadius.circular(20.0),
                border: Border.all(color: Color(0xFF36DAD9), width: 3.0),
              ),
              //textField for password input
              child: TextField(
                cursorColor: Color(0xFF36DAD9),
                decoration: InputDecoration(
                  hintText: "Password",
                  hintStyle: TextStyle(
                    fontSize: 24.0,
                    fontWeight: FontWeight.w400,
                    color: Color(0xFF949494),
                  ),
                  border: InputBorder.none,
                ),
                style: TextStyle(
                  fontSize: 24.0,
                  fontWeight: FontWeight.w400,
                  color: Color(0xFF606060),
                ),
                obscureText: true,
              ),
            ),
            SizedBox(height: 32),
            //container for login button
            Container(
              padding: EdgeInsets.symmetric(horizontal: 16, vertical: 1),
              width: 309,
              decoration: BoxDecoration(
                color: Color(0xFF36DAD9),
                borderRadius: BorderRadius.circular(20.0),
              ),
              //textbutton for login
              child: TextButton(
                style: TextButton.styleFrom(
                  backgroundColor: Color(0xFF36DAD9),
                  minimumSize: Size(309, 56),
                  shape: RoundedRectangleBorder(
                    borderRadius: BorderRadius.circular(20.0),
                  ),
                  textStyle: TextStyle(
                    fontSize: 32.0,
                    fontWeight: FontWeight.w500,
                  ),
                ),
                onPressed: () {
                  Navigator.of(context).pushNamed(HomeScreen.routeName);
                },
                child: Text("Log in", style: TextStyle(color: Colors.white)),
              ),
            ),
            SizedBox(height: 16),
            //text button for forgot password
            TextButton(
              onPressed: () {
                Navigator.of(context).pushNamed(ForgotPasswordScreen.routeName);
              },
              child: Text(
                "Forgot password?",
                style: TextStyle(
                  fontSize: 24.0,
                  fontWeight: FontWeight.w400,
                  color: Color(0xFF949494),
                ),
              ),
            ),
            // "Or" text
            Text(
              "Or",
              style: TextStyle(
                fontSize: 24.0,
                fontWeight: FontWeight.w400,
                color: Color(0xFF949494),
              ),
            ),
            Row(
              mainAxisAlignment: MainAxisAlignment.center,
              children: [
                //"Log in with" text
                Text(
                  "Log in with",
                  style: TextStyle(
                    fontSize: 24.0,
                    fontWeight: FontWeight.w400,
                    color: Color(0xFF949494),
                  ),
                ),
                //textbutton for phone number
                TextButton(
                  onPressed: () {
                    Navigator.of(
                      context,
                    ).pushNamed(PhoneNumberScreen.routeName);
                  },
                  child: Text(
                    "phone number",
                    style: TextStyle(
                      fontSize: 24.0,
                      fontWeight: FontWeight.w400,
                      color: Color(0xFF36DAD9),
                    ),
                  ),
                ),
              ],
            ),
            SizedBox(height: 60),
            //outlinedbutton for Google sign in
            OutlinedButton.icon(
              style: OutlinedButton.styleFrom(
                side: BorderSide(color: Color(0xFF36DAD9), width: 3.0),
                backgroundColor: Color(0xFFFFFFFF),
                minimumSize: Size(309, 56),
                shape: RoundedRectangleBorder(
                  borderRadius: BorderRadius.circular(20.0),
                ),
              ),
              onPressed: () {},
              icon: Image.asset(
                "images/Screenshot 2025-06-01 200944.png",
                height: 50,
                width: 50,
              ),
              label: Text(
                "Sign in with Google",
                style: TextStyle(
                  fontSize: 24.0,
                  fontWeight: FontWeight.w600,
                  color: Color(0xFF949494),
                ),
              ),
            ),

            SizedBox(height: 16),
            Row(
              mainAxisAlignment: MainAxisAlignment.center,
              children: [
                //"Don't have an account?" text
                Text(
                  "Don't have an account?",
                  style: TextStyle(
                    fontSize: 20.0,
                    fontWeight: FontWeight.w400,
                    color: Color(0xFF949494),
                  ),
                ),
                //textbutton for sign up
                TextButton(
                  onPressed: () {
                    Navigator.of(
                      context,
                    ).pushNamed(CreateAccountScreen.routeName);
                  },
                  child: Text(
                    "Sign up",
                    style: TextStyle(
                      fontSize: 20.0,
                      fontWeight: FontWeight.w400,
                      color: Color(0xFF36DAD9),
                    ),
                  ),
                ),
              ],
            ),
          ],
        ),
      ),
      ),
    );
  }
}