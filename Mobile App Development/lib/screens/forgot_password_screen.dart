import 'package:flutter/material.dart';
import 'package:part_2/screens/home_screen.dart';
import 'package:part_2/screens/login_screen.dart';
import 'package:part_2/screens/phone_number_screen.dart';
import 'package:part_2/screens/create_account_screen.dart';

class ForgotPasswordScreen extends StatefulWidget {
  const ForgotPasswordScreen({super.key});

  static const routeName = '/forgot_password';

  @override
  State<ForgotPasswordScreen> createState() => ForgotPasswordScreenState();
}

class ForgotPasswordScreenState extends State<ForgotPasswordScreen> {
  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: Color(0xFFF7F8FA),
      body: Container(
        padding: const EdgeInsets.all(18.0),
        child: SingleChildScrollView(
          child: Column(
            children: [
              SizedBox(height: 40),
              //back arrow icon
              Align(
                alignment: Alignment.topLeft,
                child: IconButton(
                  icon: Icon(
                    Icons.arrow_back,
                    color: Color(0xFF36DAD9),
                    size: 60,
                  ),
                  onPressed: () {
                    Navigator.of(context).pushNamed(LoginScreen.routeName);
                  },
                ),
              ),
              //"Watetrackie" text
              Container(
                alignment: Alignment.center,
                padding: const EdgeInsets.only(bottom: 40.0),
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
              // "Enter for verification email" text
              Text(
                "Enter for verification email",
                style: TextStyle(
                  fontSize: 24.0,
                  fontWeight: FontWeight.w400,
                  color: Color(0xFF949494),
                ),
              ),
              SizedBox(height: 24),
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
              SizedBox(height: 32),
              //container for send button
              Container(
                padding: EdgeInsets.symmetric(horizontal: 16, vertical: 1),
                width: 309,
                decoration: BoxDecoration(
                  color: Color(0xFF36DAD9),
                  borderRadius: BorderRadius.circular(20.0),
                ),
                //textbutton for send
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
                  child: Text("Send", style: TextStyle(color: Colors.white)),
                ),
              ),
              SizedBox(height: 32),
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
