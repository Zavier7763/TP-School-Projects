import 'package:flutter/material.dart';
import 'package:part_2/screens/home_screen.dart';
import 'package:part_2/screens/login_screen.dart';

class CreateAccountScreen extends StatefulWidget {
  const CreateAccountScreen({super.key});

  static const routeName = '/create_account';

  @override
  State<CreateAccountScreen> createState() => CreateAccountScreenState();
}

class CreateAccountScreenState extends State<CreateAccountScreen> {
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
              SizedBox(height: 24),
              //container for username input
              Container(
                padding: EdgeInsets.symmetric(horizontal: 16, vertical: 1),
                width: 309,
                decoration: BoxDecoration(
                  color: Color(0xFFFFFFFF),
                  borderRadius: BorderRadius.circular(20.0),
                  border: Border.all(color: Color(0xFF36DAD9), width: 3.0),
                ),
                //textField for username input
                child: TextField(
                  cursorColor: Color(0xFF36DAD9),
                  decoration: InputDecoration(
                    hintText: "Username",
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
                  
                ),
              ),
              SizedBox(height: 32),
              //container for create account button
              Container(
                padding: EdgeInsets.symmetric(horizontal: 16, vertical: 1),
                width: 309,
                decoration: BoxDecoration(
                  color: Color(0xFF36DAD9),
                  borderRadius: BorderRadius.circular(20.0),
                ),
                //textbutton for create account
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
                  child: Text("Create account", style: TextStyle(color: Colors.white)),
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
              SizedBox(height: 32),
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
            ],
          ),
        ),
      ),
    );
  }
}